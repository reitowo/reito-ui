'use client';

import * as React from 'react';
import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area';
import { mergeStateClassName } from '../lib/utils.js';

function ScrollArea({
  className,
  children,
  variant = 'default',
  horizontal = false,
  viewportProps,
  ...props
}: ScrollAreaPrimitive.Root.Props & {
  variant?: 'default' | 'inset';
  horizontal?: boolean;
  viewportProps?: React.ComponentProps<typeof ScrollAreaPrimitive.Viewport>;
}) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      data-variant={variant}
      className={mergeStateClassName(
        className,
        'relative isolate',
        variant === 'inset' &&
          'px-[var(--rui-component-scroll-area-padding-x)] py-[var(--rui-component-scroll-area-padding-y)]',
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        data-overlay-viewport=""
        {...viewportProps}
        className={mergeStateClassName(
          viewportProps?.className,
          'rui-scroll-focus size-full rounded-[inherit]',
        )}
      >
        <ScrollAreaPrimitive.Content style={horizontal ? undefined : { minWidth: 0 }}>
          {children}
        </ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      {horizontal && <ScrollBar orientation="horizontal" />}
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

function ScrollBar({
  className,
  orientation = 'vertical',
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={mergeStateClassName(
        className,
        'rui-overlay-scrollbar flex touch-none select-none data-horizontal:flex-col',
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="rui-overlay-scrollbar-thumb relative flex-1 rounded-full"
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

export { ScrollArea, ScrollBar };
