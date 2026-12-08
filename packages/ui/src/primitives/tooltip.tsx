'use client';
import { ThemePortalScope } from '../theme.js';

import { tokenMetrics } from '@ringkits/tokens/metrics';
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import { popupMotionClassName } from '../recipes/index.js';
import { cn, mergeStateClassName } from '../lib/utils.js';

function TooltipProvider({
  delay = tokenMetrics['tooltip-delay'],
  ...props
}: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} {...props} />;
}

function Tooltip({ ...props }: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({
  className,
  side = 'top',
  sideOffset = tokenMetrics['space-1'],
  align = 'center',
  alignOffset = 0,
  showArrow = true,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'> & {
    showArrow?: boolean;
  }) {
  return (
    <TooltipPrimitive.Portal>
      <ThemePortalScope>
        <TooltipPrimitive.Positioner
          align={align}
          alignOffset={alignOffset}
          side={side}
          sideOffset={sideOffset}
          className="isolate z-[var(--rui-z-popover)]"
        >
          <TooltipPrimitive.Popup
            data-slot="tooltip-content"
            className={mergeStateClassName(className, [
              // Layout
              'z-[var(--rui-z-popover)] inline-flex w-fit max-w-[var(--rui-container-2xs)] origin-(--transform-origin) flex-wrap items-center',
              // Spacing
              'gap-1.5',
              // Surface
              'rounded-md bg-foreground shadow-[var(--rui-floating-elevation)]',
              // Spacing
              'px-[var(--rui-space-2)] py-[var(--rui-space-1)]',
              // Typography
              'text-xs leading-snug text-background',
              // Child and composition rules
              'has-data-[slot=kbd]:pr-1.5',
              '**:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-[var(--rui-z-popover)] **:data-[slot=kbd]:rounded-sm',
              // Motion
              popupMotionClassName,
            ])}
            {...props}
          >
            {children}
            {showArrow && (
              <TooltipPrimitive.Arrow
                className={cn([
                  // Layout
                  'z-[var(--rui-z-popover)] size-2.5 translate-y-[calc(-50%-2*var(--rui-border-width))] rotate-45',
                  // Surface
                  'rounded-[var(--rui-radius-2xs)] bg-foreground fill-foreground',
                  // Component state
                  'data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1',
                  'data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2',
                  'data-[side=top]:-bottom-2.5',
                ])}
              />
            )}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </ThemePortalScope>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
