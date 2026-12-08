import type { ReactNode } from 'react';
import { Button } from '../primitives/button.js';
import { cn } from '../lib/utils.js';
import type { ScrollerSurfaceProps } from './virtual-scroller-types.js';

interface SurfaceProps extends Omit<ScrollerSurfaceProps, 'label' | 'viewportClassName'> {
  mode: 'list' | 'grid';
  empty: boolean;
  probe: ReactNode;
  children: ReactNode;
}

export function ScrollerSurface({
  mode,
  empty,
  probe,
  className,
  error,
  onRetry,
  loading,
  emptyMessage,
  children,
}: SurfaceProps) {
  return (
    <div
      data-slot="virtual-scroller"
      data-mode={mode}
      className={cn(
        'relative min-w-0 rounded-md border border-border font-sans text-sm text-foreground',
        className,
      )}
    >
      {probe}
      {error ? (
        <div className="grid gap-[var(--rui-content-gap-sm)] p-[var(--rui-content-padding)]">
          <p role="alert" className="text-destructive">
            {error}
          </p>
          {onRetry && (
            <Button variant="outline" onClick={onRetry}>
              重试
            </Button>
          )}
        </div>
      ) : empty ? (
        <p role="status" className="p-[var(--rui-content-padding)] text-muted-foreground">
          {loading ? '加载中…' : emptyMessage}
        </p>
      ) : (
        children
      )}
    </div>
  );
}
