import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { Button } from '../primitives/button.js';
import { highlightCode } from './code-highlight.js';
import { codeLines } from './code-lines.js';
import { cn } from '../lib/utils.js';
import { controlTransitionClassName } from '../recipes/index.js';

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  onCopy?: (code: string) => void | Promise<void>;
  copyable?: boolean;
  /** `inline` drops the toolbar for dense trace rows; copy moves to a hover action. */
  variant?: 'default' | 'embedded' | 'inline' | 'command';
  /** Optional toolbar content, such as a package-manager selector. Copy still uses the current code. */
  header?: ReactNode;
  /** Visual line numbers stay out of selection, copying and the accessibility tree. */
  lineNumbers?: boolean;
  /** Source lines to emphasize, counted from 1. */
  highlightLines?: readonly number[];
  wrap?: boolean;
  className?: string;
  style?: CSSProperties;
  /** CSS height limit for the scrolling code viewport. Numbers are pixels. */
  maxHeight?: number | string;
}

/** Grammar-based highlighting with exact source copying and plain-text fallback. */
export function CodeBlock({
  code,
  language = 'text',
  filename,
  onCopy,
  copyable = true,
  variant = 'default',
  header,
  lineNumbers = false,
  highlightLines,
  wrap = false,
  className,
  style,
  maxHeight,
}: CodeBlockProps) {
  const inline = variant === 'inline';
  const showLineNumbers = lineNumbers && !inline;
  const formatLines = showLineNumbers || Boolean(highlightLines?.length);
  const highlighted = useMemo(() => highlightCode(code, language), [code, language]);
  const lines = useMemo(
    () => (formatLines ? codeLines(code, highlighted.content) : undefined),
    [code, formatLines, highlighted.content],
  );
  const emphasis = new Set(highlightLines);
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);
  const [error, setError] = useState('');
  const currentCode = useRef(code);
  const inFlight = useRef(false);
  currentCode.current = code;
  useEffect(() => {
    setCopied(false);
    setError('');
  }, [code]);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  async function copy() {
    if (inFlight.current) return;
    const copiedCode = code;
    inFlight.current = true;
    setCopying(true);
    setError('');
    try {
      if (onCopy) await onCopy(code);
      else await navigator.clipboard.writeText(code);
      if (currentCode.current === copiedCode) setCopied(true);
    } catch {
      if (currentCode.current === copiedCode) setError('复制失败，请选择代码手动复制。');
    } finally {
      inFlight.current = false;
      setCopying(false);
    }
  }
  const copyLabel = copied ? '代码已复制' : '复制代码';
  const copyIcon = copied ? (
    <Check className="size-[var(--rui-component-code-block-icon-size)]" aria-hidden="true" />
  ) : (
    <Copy className="size-[var(--rui-component-code-block-icon-size)]" aria-hidden="true" />
  );
  const copyButton = copyable && (!inline || Boolean(code)) && (
    <Button
      type="button"
      variant="ghost"
      size={inline ? 'icon-xs' : 'xs'}
      className={cn(
        inline
          ? 'absolute end-0 top-0 bg-[var(--rui-component-code-block-surface)] opacity-0 group-hover/code-block:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100'
          : 'h-auto min-h-[var(--rui-control-height-xs)] gap-1.5 py-0 text-[length:inherit] text-[var(--rui-component-code-block-header-foreground)] leading-[inherit]',
        controlTransitionClassName,
      )}
      disabled={!code || copying}
      aria-label={copyLabel}
      title={copyLabel}
      onClick={() => void copy()}
    >
      {copyIcon}
      {!inline && (
        <span className="inline-grid">
          <span aria-hidden="true" className="invisible col-start-1 row-start-1">
            已复制
          </span>
          <span className="col-start-1 row-start-1">{copied ? '已复制' : '复制'}</span>
        </span>
      )}
    </Button>
  );
  return (
    <figure
      data-slot="code-block"
      data-variant={variant}
      style={style}
      className={cn(
        'rui-code-block group/code-block relative m-0 min-w-0 overflow-hidden',
        inline && 'rounded-xs bg-[var(--rui-component-code-block-surface)]',
        (variant === 'default' || variant === 'command') &&
          'rounded-lg bg-[var(--rui-component-code-block-surface)]',
        className,
      )}
    >
      {!inline && (
        <figcaption className="rui-code-header flex min-w-0 items-center gap-2 border-b">
          {header ? (
            <div className="min-w-0 flex-1">{header}</div>
          ) : (
            <span className="flex min-w-0 flex-1 items-center gap-2" title={filename || language}>
              {filename && (
                <FileCode2
                  className="size-[var(--rui-component-code-block-icon-size)] shrink-0"
                  aria-hidden="true"
                />
              )}
              <span className="truncate">{filename || language}</span>
            </span>
          )}
          {copyButton}
        </figcaption>
      )}
      {code ? (
        <pre
          data-line-numbers={showLineNumbers || undefined}
          data-wrap={wrap || undefined}
          dir="ltr"
          style={
            {
              maxHeight,
              '--code-line-number-digits': String(lines?.length ?? 1).length,
            } as CSSProperties
          }
          tabIndex={0}
          aria-label={`${filename || language}代码`}
          className={cn(
            'max-h-96 overflow-auto focus-visible:outline-[length:var(--rui-focus-width)] focus-visible:outline-ring',
            inline
              ? 'max-h-80 px-2 py-0.5 font-mono text-xs leading-[var(--rui-line-caption)]'
              : 'rui-code-body',
          )}
        >
          <code
            data-slot="code-content"
            data-language={highlighted.language}
            data-highlighted={highlighted.highlighted}
          >
            {lines
              ? lines.map(({ content, ending }, index) => (
                  <span
                    className="rui-code-line"
                    key={index}
                    data-highlight={emphasis.has(index + 1) || undefined}
                  >
                    {showLineNumbers && (
                      <span
                        className="rui-code-line-number"
                        aria-hidden="true"
                        data-line={index + 1}
                      />
                    )}
                    <span className="rui-code-line-text">{content}</span>
                    {ending && <span hidden>{ending}</span>}
                  </span>
                ))
              : highlighted.content}
          </code>
        </pre>
      ) : (
        <p
          className={cn(
            'text-muted-foreground',
            inline ? 'px-2 py-0.5 text-xs' : 'p-[var(--rui-content-padding)] text-sm',
          )}
        >
          没有可显示的代码
        </p>
      )}
      {inline && copyButton}
      <span role="status" className="sr-only">
        {copied ? '代码已复制' : ''}
      </span>
      {error && (
        <p
          role="alert"
          className={cn(
            'text-xs text-destructive',
            inline
              ? 'px-2 py-0.5'
              : 'border-t px-[var(--rui-cell-padding-x)] py-[var(--rui-cell-padding-y)]',
          )}
        >
          {error}
        </p>
      )}
    </figure>
  );
}
