import {
  focusRingBorderlessClassName,
  popupMotionClassName,
  popupSurfaceClassName,
} from '../recipes/index.js';
import { ThemePortalScope } from '../theme.js';
import { tokenMetrics } from '@ringkits/tokens/metrics';
import * as React from 'react';
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import { PreviewCard as PreviewCardPrimitive } from '@base-ui/react/preview-card';
import { cn, mergeStateClassName } from '../lib/utils.js';

export type PopoverTriggerMode = 'click' | 'hover';

const PopoverModeContext = React.createContext<PopoverTriggerMode>('click');

function Popover({
  mode = 'click',
  ...props
}: PopoverPrimitive.Root.Props & {
  mode?: PopoverTriggerMode;
}) {
  return (
    <PopoverModeContext.Provider value={mode}>
      {mode === 'hover' ? (
        <PreviewCardPrimitive.Root
          data-slot="popover"
          {...(props as PreviewCardPrimitive.Root.Props)}
        />
      ) : (
        <PopoverPrimitive.Root data-slot="popover" {...props} />
      )}
    </PopoverModeContext.Provider>
  );
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
  const mode = React.useContext(PopoverModeContext);
  if (mode === 'hover') {
    return (
      <PreviewCardPrimitive.Trigger
        data-slot="popover-trigger"
        {...(props as PreviewCardPrimitive.Trigger.Props)}
      />
    );
  }
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverClose({ ...props }: PopoverPrimitive.Close.Props) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

function PopoverContent({
  className,
  variant = 'default',
  align = 'center',
  alignOffset = 0,
  side = 'bottom',
  sideOffset = tokenMetrics['space-1'],
  ...props
}: PopoverPrimitive.Popup.Props & { variant?: 'default' | 'list' } & Pick<
    PopoverPrimitive.Positioner.Props,
    'align' | 'alignOffset' | 'side' | 'sideOffset'
  >) {
  const mode = React.useContext(PopoverModeContext);
  const popupClassName = mergeStateClassName(className, [
    // Layout
    'z-[var(--rui-z-popover)] flex w-72 origin-(--transform-origin) flex-col',
    // Spacing
    'gap-[var(--rui-content-gap-sm)]',
    // Surface
    'bg-popover',
    // Spacing
    variant === 'list'
      ? 'w-max max-w-[var(--available-width)] max-h-[var(--available-height)] gap-0 rounded-[var(--rui-component-menu-popup-radius)] px-[var(--rui-component-menu-popup-padding-x)] py-[var(--rui-component-menu-popup-padding-y)]'
      : 'rounded-surface px-[var(--rui-compact-surface-padding-x)] py-[var(--rui-compact-surface-padding-y)]',
    // Typography
    'text-sm text-popover-foreground',
    // Surface
    popupSurfaceClassName,
    'outline-hidden',
    // Motion
    popupMotionClassName,
  ]);

  if (mode === 'hover') {
    return (
      <PreviewCardPrimitive.Portal>
        <ThemePortalScope>
          <PreviewCardPrimitive.Positioner
            align={align}
            alignOffset={alignOffset}
            side={side}
            sideOffset={sideOffset}
            className="isolate z-[var(--rui-z-popover)]"
          >
            <PreviewCardPrimitive.Popup
              data-slot="popover-content"
              data-variant={variant}
              className={popupClassName as PreviewCardPrimitive.Popup.Props['className']}
              {...(props as PreviewCardPrimitive.Popup.Props)}
            />
          </PreviewCardPrimitive.Positioner>
        </ThemePortalScope>
      </PreviewCardPrimitive.Portal>
    );
  }

  return (
    <PopoverPrimitive.Portal>
      <ThemePortalScope>
        <PopoverPrimitive.Positioner
          align={align}
          alignOffset={alignOffset}
          side={side}
          sideOffset={sideOffset}
          className="isolate z-[var(--rui-z-popover)]"
        >
          <PopoverPrimitive.Popup
            data-slot="popover-content"
            data-variant={variant}
            className={popupClassName}
            {...props}
          />
        </PopoverPrimitive.Positioner>
      </ThemePortalScope>
    </PopoverPrimitive.Portal>
  );
}

/** Read-only evidence, not an action menu or a selectable listbox. */
function PopoverList({ className, tabIndex = 0, ...props }: React.ComponentProps<'ul'>) {
  return (
    <ul
      data-slot="popover-list"
      tabIndex={tabIndex}
      className={cn(
        'm-0 min-h-0 min-w-0 list-none overflow-auto overscroll-contain p-0 outline-none',
        focusRingBorderlessClassName,
        className,
      )}
      {...props}
    />
  );
}

function PopoverListItem({
  className,
  children,
  metadata,
  layout = 'inline',
  ...props
}: React.ComponentProps<'li'> & {
  metadata?: React.ReactNode;
  layout?: 'inline' | 'stacked';
}) {
  return (
    <li
      data-slot="popover-list-item"
      data-layout={layout}
      className={cn(
        'flex min-w-0 gap-2 px-[var(--rui-cell-padding-x)] py-[var(--rui-cell-padding-y)] text-sm leading-normal',
        layout === 'inline' ? 'items-center' : 'flex-col items-start gap-1',
        className,
      )}
      {...props}
    >
      <span
        data-slot="popover-list-label"
        className={
          layout === 'inline'
            ? 'min-w-0 flex-1 truncate'
            : 'min-w-0 max-w-full whitespace-normal break-words'
        }
      >
        {children}
      </span>
      {metadata != null && (
        <span
          data-slot="popover-list-metadata"
          className={cn(
            'text-muted-foreground',
            layout === 'inline'
              ? 'shrink-0 whitespace-nowrap tabular-nums'
              : 'max-w-full whitespace-normal break-words',
          )}
        >
          {metadata}
        </span>
      )}
    </li>
  );
}

function PopoverHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="popover-header"
      className={cn('flex flex-col gap-0.5 text-sm', className)}
      {...props}
    />
  );
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  const mode = React.useContext(PopoverModeContext);
  if (mode === 'hover') {
    return (
      <div
        data-slot="popover-title"
        className={cn('font-medium', typeof className === 'string' ? className : undefined)}
        {...(props as React.ComponentProps<'div'>)}
      />
    );
  }
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={mergeStateClassName(className, 'font-medium')}
      {...props}
    />
  );
}

function PopoverDescription({ className, ...props }: PopoverPrimitive.Description.Props) {
  const mode = React.useContext(PopoverModeContext);
  if (mode === 'hover') {
    return (
      <p
        data-slot="popover-description"
        className={cn(
          'text-muted-foreground',
          typeof className === 'string' ? className : undefined,
        )}
        {...(props as React.ComponentProps<'p'>)}
      />
    );
  }
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={mergeStateClassName(className, 'text-muted-foreground')}
      {...props}
    />
  );
}

export {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverList,
  PopoverListItem,
  PopoverTitle,
  PopoverTrigger,
};
