import * as React from 'react';
import { fieldStateClassName } from '../recipes/index.js';
import { cn } from '../lib/utils.js';
import { TextareaScrollbar } from './textarea-scrollbar.js';
import { focusRingClassName } from '../recipes/index.js';

export interface TextareaProps extends React.ComponentProps<'textarea'> {
  /** Allow the user to drag the lower edge to set the height. */
  resizable?: boolean;
}

function Textarea({ className, resizable = false, style, ref, wrap, ...props }: TextareaProps) {
  const editor = React.useRef<HTMLTextAreaElement>(null);
  React.useImperativeHandle(ref, () => editor.current!, []);
  const anchor = '--textarea-' + React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <>
      <textarea
        ref={editor}
        wrap={wrap}
        style={{
          ...style,
          anchorName: [style?.anchorName, anchor]
            .filter((name) => name && name !== 'none')
            .join(', '),
        }}
        data-slot="textarea"
        className={cn(
          [
            // Layout
            'flex field-sizing-content min-h-[var(--rui-textarea-min-height)] w-full',
            // Surface
            'rounded-[var(--rui-component-input-radius)] border',
            fieldStateClassName,
            // Spacing
            'px-[var(--rui-component-input-padding-x)] py-[var(--rui-compact-surface-padding-y)]',
            // Typography
            'text-[length:var(--rui-component-input-font-size)]',
            // Surface
            'outline-none',
            // Layout
            'placeholder:text-muted-foreground',
            // Keyboard focus
            focusRingClassName,
            // Disabled state
            'disabled:cursor-not-allowed disabled:opacity-[var(--rui-opacity-disabled)]',
            // Validation state
            'rui-validation',
          ],
          resizable ? 'resize-y' : 'resize-none',
          className,
        )}
        {...props}
      />
      {wrap !== 'off' && (
        <TextareaScrollbar editor={editor} anchor={anchor} resizable={resizable} />
      )}
    </>
  );
}

export { Textarea };
