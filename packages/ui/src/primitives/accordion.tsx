import { focusRingClassName, interactiveItemTransitionClassName } from '../recipes/index.js';
import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';
import { cn, mergeStateClassName } from '../lib/utils.js';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';

function Accordion({ className, ...props }: AccordionPrimitive.Root.Props) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={mergeStateClassName(className, 'flex w-full flex-col')}
      {...props}
    />
  );
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={mergeStateClassName(className, 'not-last:border-b')}
      {...props}
    />
  );
}

function AccordionTrigger({ className, children, ...props }: AccordionPrimitive.Trigger.Props) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={mergeStateClassName(className, [
          // Layout
          'group/accordion-trigger relative flex flex-1 items-center justify-between gap-[var(--rui-space-3)]',
          // Surface
          'rounded-[var(--rui-radius-sm)] border border-transparent',
          // Spacing
          'px-[var(--rui-space-1)] py-[var(--rui-space-3)]',
          // Typography
          'text-left text-sm font-medium text-foreground',
          // Motion
          interactiveItemTransitionClassName,
          // Surface
          'outline-none',
          // Pointer interaction
          'hover:text-foreground/80',
          // Keyboard focus
          focusRingClassName,
          'focus-visible:after:border-ring',
          // Disabled state
          'aria-disabled:pointer-events-none aria-disabled:opacity-[var(--rui-opacity-disabled)]',
          // Child and composition rules
          '**:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground',
        ])}
        {...props}
      >
        {children}
        <ChevronDownIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none shrink-0 group-aria-expanded/accordion-trigger:hidden"
        />
        <ChevronUpIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none hidden shrink-0 group-aria-expanded/accordion-trigger:inline"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({ className, children, ...props }: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className={mergeStateClassName(
        typeof className === 'function' ? className : undefined,
        'overflow-hidden text-sm data-open:animate-accordion-down data-closed:animate-accordion-up',
      )}
      {...props}
    >
      <div
        className={cn(
          'h-(--accordion-panel-height) px-[var(--rui-space-1)] pt-0 pb-[var(--rui-space-3)] text-muted-foreground data-ending-style:h-0 data-starting-style:h-0 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-3',
          // Static classes have always styled the padded content.
          typeof className === 'string' ? className : undefined,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
