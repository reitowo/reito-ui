import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, Button, Spinner, useRingTheme } from '@ringkits/ui/basic';
import { sitePath } from '../../routes';

export function AffectPreview({ url, label }: { url: string; label: string }) {
  const slug = new URL(url).pathname.split('/').filter(Boolean).at(-1)!;
  const endpoint = sitePath('__component-review/affect/' + slug);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [height, setHeight] = useState<number>();
  const frame = useRef<HTMLIFrameElement>(null);
  const scheme = useRingTheme()?.scheme;
  const [initialScheme] = useState(scheme);
  const syncTheme = useCallback(() => {
    if (scheme)
      frame.current?.contentWindow?.postMessage({ type: 'ring-affect-theme', scheme }, '*');
  }, [scheme]);
  useEffect(syncTheme, [syncTheme]);
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    fetch(endpoint, { method: 'HEAD', cache: 'no-store', signal: controller.signal })
      .then((response) => {
        if (!controller.signal.aborted)
          setStatus(response.ok ? 'ready' : response.status === 404 ? 'missing' : 'error');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });
    return () => controller.abort();
  }, [endpoint, attempt]);
  useEffect(() => {
    function resize(event: MessageEvent) {
      if (
        !frame.current ||
        event.source !== frame.current.contentWindow ||
        event.data?.type !== 'ring-affect-height'
      )
        return;
      const value = event.data.height;
      if (typeof value === 'number' && Number.isFinite(value) && value > 0)
        setHeight(Math.ceil(value));
    }
    window.addEventListener('message', resize);
    return () => window.removeEventListener('message', resize);
  }, []);
  if (status === 'ready')
    return (
      <iframe
        ref={frame}
        title={'AffectUI 交互预览 · ' + label}
        src={initialScheme ? endpoint + '#' + initialScheme : endpoint}
        onLoad={syncTheme}
        sandbox="allow-scripts allow-forms"
        className="block min-h-32 max-h-[75dvh] w-full rounded-md border border-border"
        style={{ height }}
      />
    );
  if (status === 'loading')
    return (
      <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground" role="status">
        <Spinner aria-hidden="true" />
        <span>正在载入 AffectUI 示例…</span>
      </div>
    );
  return (
    <Alert variant={status === 'missing' ? 'default' : 'warning'} role="status">
      <AlertCircle aria-hidden="true" />
      <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
        <span>{status === 'missing' ? '本机尚未下载这个 AffectUI 示例。' : '本机预览暂时无法读取。'}</span>
        <Button variant="outline" size="xs" onClick={() => setAttempt((n) => n + 1)}>
          重新载入
        </Button>
      </AlertDescription>
    </Alert>
  );
}
