import type { ComponentProps, ReactNode } from 'react';
import type { PreviewLayout } from './preview-presentation';

export function PreviewStage({
  children,
  layout = 'content',
  width = 'auto',
  embedded = false,
  actions,
  ...props
}: ComponentProps<'div'> & {
  layout?: PreviewLayout;
  width?: 'auto' | 'narrow';
  embedded?: boolean;
  actions?: ReactNode;
}) {
  return (
    <div
      {...props}
      className="site-preview-stage"
      data-layout={layout}
      data-width={width}
      data-embedded={embedded ? '' : undefined}
    >
      <div className="site-preview-content" data-layout={layout}>{children}</div>
      {actions && <div className="site-preview-actions">{actions}</div>}
    </div>
  );
}
