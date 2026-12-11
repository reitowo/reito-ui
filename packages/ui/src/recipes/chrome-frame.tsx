import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/utils.js';
import { panelSurfaceClassName, panelToolbarClassName } from './surface.js';

export const chromeRootClassName = [
  'min-w-0 overflow-hidden rounded-[var(--rui-radius-surface)] font-sans text-sm text-foreground',
  panelSurfaceClassName,
].join(' ');

export const chromeHeaderClassName = [
  'flex h-[var(--rui-chrome-header-height)] items-center justify-between gap-[var(--rui-space-2)]',
  'border-b border-border bg-card px-[var(--rui-space-3)]',
].join(' ');

export const chromeFooterClassName =
  'border-t border-border bg-card px-[var(--rui-space-3)] py-[var(--rui-space-2)] text-xs';

export interface ChromeFrameProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  slot: string;
  label: string;
  headerIcon?: ReactNode;
  headerTitle?: ReactNode;
  headerMeta?: ReactNode;
  header?: ReactNode;
  headerClassName?: string;
  toolbar?: ReactNode;
  toolbarClassName?: string;
  toolbarAsHeader?: boolean;
  footer?: ReactNode;
  footerId?: string;
  footerClassName?: string;
  children: ReactNode;
}

/** Shared surface frame for developer and data viewers: unified radius, edge, info header, wrapping toolbar, and footer. */
export function ChromeFrame({
  slot,
  label,
  headerIcon,
  headerTitle,
  headerMeta,
  header,
  headerClassName,
  toolbar,
  toolbarClassName,
  toolbarAsHeader = false,
  footer,
  footerId,
  footerClassName,
  className,
  children,
  ...rest
}: ChromeFrameProps) {
  const hasInfoHeader =
    header !== undefined ||
    headerTitle !== undefined ||
    headerMeta !== undefined ||
    headerIcon !== undefined;
  const ToolbarTag = toolbarAsHeader ? 'header' : 'div';
  return (
    <section
      data-slot={slot}
      aria-label={label}
      className={cn(chromeRootClassName, className)}
      {...rest}
    >
      {hasInfoHeader && (
        <header data-slot={`${slot}-header`} className={cn(chromeHeaderClassName, headerClassName)}>
          {header ?? (
            <>
              <span className="flex min-w-0 items-center gap-[var(--rui-space-2)] text-xs font-medium text-foreground">
                {headerIcon}
                <span className="truncate">{headerTitle}</span>
              </span>
              {headerMeta && <div className="flex shrink-0 items-center">{headerMeta}</div>}
            </>
          )}
        </header>
      )}
      {toolbar && (
        <ToolbarTag
          data-slot={`${slot}-toolbar`}
          className={cn(panelToolbarClassName, toolbarClassName)}
        >
          {toolbar}
        </ToolbarTag>
      )}
      {children}
      {footer && (
        <div id={footerId} className={cn(chromeFooterClassName, footerClassName)}>
          {footer}
        </div>
      )}
    </section>
  );
}
