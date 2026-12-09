import { useEffect, useRef, useState } from 'react';
import { SquareTerminal } from 'lucide-react';
import type { ITerminalOptions, Terminal as Xterm } from '@xterm/xterm';
import { panelSurfaceClassName } from '../recipes/index.js';
import { useRingTheme } from '../theme.js';
import { cn } from '../lib/utils.js';

export type TerminalChunk = string | Uint8Array;

export interface TerminalConnection {
  subscribe: (receive: (chunk: TerminalChunk) => void) => () => void;
  send?: (input: string) => void;
  resize?: (columns: number, rows: number) => void;
}

export interface TerminalViewportProps {
  connection: TerminalConnection;
  label?: string;
  showHeader?: boolean;
  readOnly?: boolean;
  scrollback?: number;
  renderer?: 'auto' | 'webgl' | 'dom';
  className?: string;
}

function terminalTheme(host: HTMLElement): ITerminalOptions {
  const style = getComputedStyle(host);
  const color = (token: string) => style.getPropertyValue(`--rui-${token}`).trim() || undefined;
  return {
    fontFamily: style.fontFamily,
    fontSize: Number.parseFloat(style.fontSize),
    lineHeight: 1.55,
    fontWeight: '400',
    fontWeightBold: '600',
    cursorStyle: 'bar',
    cursorInactiveStyle: 'outline',
    cursorBlink: true,
    cursorWidth: 2,
    smoothScrollDuration: 100,
    theme: {
      background: style.backgroundColor,
      foreground: style.color,
      cursor: style.color,
      selectionBackground: color('active'),
      black: color('sunken'),
      brightBlack: color('text-muted'),
      red: color('danger'),
      brightRed: color('danger'),
      green: color('success'),
      brightGreen: color('success'),
      yellow: color('warning'),
      brightYellow: color('warning'),
      blue: color('accent'),
      brightBlue: color('action-accent'),
      cyan: color('action-accent-hover'),
      brightCyan: color('accent'),
      white: style.color,
      brightWhite: style.color,
    },
  };
}

/** A renderer for an application-owned TTY transport backed by @xterm/xterm. */
export function TerminalViewport({
  connection,
  label = '终端会话',
  showHeader = true,
  readOnly = false,
  scrollback = 4000,
  renderer = 'auto',
  className,
}: TerminalViewportProps) {
  const host = useRef<HTMLDivElement>(null);
  const terminal = useRef<Xterm | null>(null);
  const syncTheme = useRef<(() => void) | null>(null);
  const settings = useRef({ readOnly, scrollback, renderer });
  settings.current = { readOnly, scrollback, renderer };
  const theme = useRingTheme();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const pending: TerminalChunk[] = [];
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    let resizeObserver: ResizeObserver | undefined;
    setStatus('loading');

    function disconnect() {
      disposed = true;
      unsubscribe?.();
      unsubscribe = undefined;
      resizeObserver?.disconnect();
      terminal.current?.dispose();
      terminal.current = null;
      syncTheme.current = null;
      pending.length = 0;
    }

    async function open() {
      try {
        unsubscribe = connection.subscribe((chunk) => {
          if (disposed) return;
          if (terminal.current) terminal.current.write(chunk);
          else pending.push(chunk);
        });
        const [{ Terminal }, { FitAddon }, { WebLinksAddon }, { Unicode11Addon }] =
          await Promise.all([
            import('@xterm/xterm'),
            import('@xterm/addon-fit'),
            import('@xterm/addon-web-links'),
            import('@xterm/addon-unicode11'),
            import('./terminal-styles.js'),
          ]);
        if (disposed) return;
        const view = new Terminal({
          ...terminalTheme(element!),
          allowProposedApi: true,
          screenReaderMode: true,
          scrollback: scrollbackLines(settings.current.scrollback),
          disableStdin: settings.current.readOnly || !connection.send,
        });
        terminal.current = view;
        const fit = new FitAddon();
        const webLinks = new WebLinksAddon();
        const unicode11 = new Unicode11Addon();
        view.loadAddon(fit);
        view.loadAddon(webLinks);
        view.loadAddon(unicode11);
        view.unicode.activeVersion = '11';
        view.open(element!);
        if (settings.current.renderer !== 'dom') {
          try {
            const { WebglAddon } = await import('@xterm/addon-webgl');
            if (!disposed) {
              const webgl = new WebglAddon();
              webgl.onContextLoss(() => webgl.dispose());
              view.loadAddon(webgl);
            }
          } catch {
            // Fall back cleanly to DOM/Canvas rendering when WebGL is unavailable.
          }
        }
        view.textarea?.setAttribute('aria-label', '终端输入');
        view.onData((input) => {
          if (!settings.current.readOnly) connection.send?.(input);
        });

        let lastSize = '';
        function resize() {
          if (disposed || !element?.clientWidth || !element.clientHeight) return;
          fit.fit();
          const size = `${view.cols}/${view.rows}`;
          if (size !== lastSize) {
            lastSize = size;
            connection.resize?.(view.cols, view.rows);
          }
        }
        syncTheme.current = () => {
          view.options = terminalTheme(element!);
          resize();
        };
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(element!);
        resize();
        void element!.ownerDocument.fonts?.ready.then(resize);
        for (const chunk of pending) view.write(chunk);
        pending.length = 0;
        setStatus('ready');
      } catch {
        if (!disposed) {
          disconnect();
          setStatus('error');
        }
      }
    }

    void open();
    return disconnect;
  }, [connection]);

  useEffect(() => syncTheme.current?.(), [theme]);
  useEffect(() => {
    if (terminal.current) {
      terminal.current.options.disableStdin = readOnly || !connection.send;
      terminal.current.options.scrollback = scrollbackLines(scrollback);
    }
  }, [connection, readOnly, scrollback]);

  return (
    <section
      data-slot="terminal-session"
      aria-label={label}
      aria-busy={status === 'loading'}
      className={cn(
        'relative min-w-0 overflow-hidden rounded-[var(--rui-radius-lg)] text-foreground',
        panelSurfaceClassName,
        className,
      )}
    >
      {showHeader && (
        <header className="flex h-[var(--rui-code-block-header-height)] items-center justify-between gap-[var(--rui-space-2)] border-b border-border bg-card px-[var(--rui-space-3)]">
          <div className="flex min-w-0 items-center gap-[var(--rui-space-2)]">
            <SquareTerminal
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="truncate text-xs font-medium text-foreground">{label}</span>
          </div>
          <div className="flex shrink-0 items-center gap-[var(--rui-space-1)] text-[length:var(--rui-text-2xs)] text-muted-foreground">
            <span
              aria-hidden="true"
              className={cn(
                'size-1.5 rounded-full',
                status === 'error'
                  ? 'bg-destructive'
                  : status === 'ready'
                    ? 'bg-[var(--rui-success)]'
                    : 'bg-muted-foreground',
              )}
            />
            <span>{status === 'error' ? '异常' : readOnly ? '只读' : '就绪'}</span>
          </div>
        </header>
      )}
      <div className="relative bg-[var(--rui-bg)] px-[var(--rui-space-4)] py-[var(--rui-space-3)]">
        <div
          ref={host}
          className="h-[var(--rui-terminal-height)] min-w-0 overflow-hidden bg-[var(--rui-bg)] font-mono text-[length:var(--rui-text-sm)]"
        />
        {status !== 'ready' && (
          <p
            role={status === 'error' ? 'alert' : 'status'}
            className="absolute start-4 top-3 text-xs text-muted-foreground"
          >
            {status === 'error' ? '终端未能打开' : '正在打开终端…'}
          </p>
        )}
      </div>
    </section>
  );
}

function scrollbackLines(value: number) {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 4000;
}

export { TerminalViewport as Terminal };
export type { TerminalViewportProps as TerminalProps };
