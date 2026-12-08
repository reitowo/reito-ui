import { focusRingBorderlessClassName } from '../recipes/index.js';
import { cn } from '../lib/utils.js';
import * as SplitterPrimitive from 'react-resizable-panels';

function Splitter({ className, ...props }: SplitterPrimitive.GroupProps) {
  return (
    <SplitterPrimitive.Group
      data-slot="splitter"
      className={cn('flex h-full w-full aria-[orientation=vertical]:flex-col', className)}
      {...props}
    />
  );
}

function SplitterPanel({ ...props }: SplitterPrimitive.PanelProps) {
  return <SplitterPrimitive.Panel data-slot="splitter-panel" {...props} />;
}

function SplitterHandle({
  withHandle,
  className,
  ...props
}: SplitterPrimitive.SeparatorProps & {
  withHandle?: boolean;
}) {
  return (
    <SplitterPrimitive.Separator
      data-slot="splitter-handle"
      className={cn(
        [
          // Layout
          'group/splitter-handle relative flex w-px cursor-col-resize items-center justify-center',
          // Surface
          'bg-border ring-offset-background',
          // Motion
          'transition-[background-color,box-shadow] duration-[var(--rui-motion-duration)] ease-[var(--rui-motion-easing)] motion-reduce:transition-none',
          // Layout
          'after:absolute after:inset-y-0 after:left-1/2 after:w-3 after:-translate-x-1/2',
          // Pointer interaction
          'hover:bg-primary/50 active:bg-primary data-[separator=hover]:bg-primary/50 data-[separator=active]:bg-primary',
          // Keyboard focus
          focusRingBorderlessClassName,
          // Component state
          'aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:cursor-row-resize',
          'aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-3 aria-[orientation=horizontal]:after:w-full',
          'aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2',
          // Child and composition rules
          '[&[aria-orientation=horizontal]>div]:rotate-90',
        ],
        className,
      )}
      {...props}
    >
      {withHandle && (
        <div
          aria-hidden="true"
          className={cn([
            'z-10 flex h-7 w-1.5 shrink-0 items-center justify-center rounded-full',
            'border border-[var(--rui-surface-edge)] bg-[var(--rui-surface-raised)] shadow-[var(--rui-control-elevation)]',
            'transition-[background-color,border-color,transform] duration-[var(--rui-motion-duration)] ease-[var(--rui-motion-easing)] motion-reduce:transition-none',
            'group-hover/splitter-handle:border-primary/50 group-hover/splitter-handle:bg-primary/25',
            'group-data-[separator=hover]/splitter-handle:border-primary/50 group-data-[separator=hover]/splitter-handle:bg-primary/25',
            'group-active/splitter-handle:scale-110 group-active/splitter-handle:border-primary group-active/splitter-handle:bg-primary',
            'group-data-[separator=active]/splitter-handle:scale-110 group-data-[separator=active]/splitter-handle:border-primary group-data-[separator=active]/splitter-handle:bg-primary',
          ])}
        />
      )}
    </SplitterPrimitive.Separator>
  );
}

export { Splitter, SplitterHandle, SplitterPanel };
