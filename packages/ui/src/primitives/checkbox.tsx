'use client';
import { focusRingClassName, selectionMarkClassName } from '../recipes/index.js';
import { useThemeColor, type ThemeColor } from '../theme.js';

import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import { mergeStateClassName } from '../lib/utils.js';

function Checkbox({
  className,
  color,
  style,
  ...props
}: Omit<CheckboxPrimitive.Root.Props, 'color'> & { color?: ThemeColor }) {
  const colorStyle = useThemeColor(color);
  return (
    <CheckboxPrimitive.Root
      data-rui-color={color}
      style={
        typeof style === 'function'
          ? (state) => ({ ...colorStyle, ...style(state) })
          : { ...colorStyle, ...style }
      }
      data-slot="checkbox"
      className={mergeStateClassName(className, [
        // Layout
        'peer relative flex size-4 shrink-0 items-center justify-center',
        // Surface
        'group/checkbox rounded-[var(--rui-radius-xs)]',
        selectionMarkClassName,
        // Disabled state
        'group-has-disabled/field:opacity-[var(--rui-opacity-disabled)]',
        // Layout
        'after:absolute after:-inset-x-3 after:-inset-y-2',
        // Keyboard focus
        focusRingClassName,
        // Disabled state
        'data-disabled:cursor-not-allowed data-disabled:opacity-[var(--rui-opacity-disabled)]',
        // Dark theme
        'dark:bg-input/30',
        // Validation state
        'rui-validation',
        // Component state
        'data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-checked:shadow-[var(--rui-control-elevation)]',
        'data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground data-indeterminate:shadow-[var(--rui-control-elevation)]',
        // Keyboard focus
        'group-has-[:focus-visible]/field-label:data-checked:border-primary',
        // Dark theme
        'dark:data-checked:border-primary dark:data-checked:bg-primary dark:data-indeterminate:border-primary dark:data-indeterminate:bg-primary',
      ])}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className={[
          'grid place-content-center text-current',
          'transition-[scale,opacity] duration-[var(--rui-motion-duration)] ease-[var(--rui-motion-easing-emphasized)]',
          'data-starting-style:scale-[var(--rui-motion-popup-scale)] data-starting-style:opacity-0 data-ending-style:opacity-0',
          'motion-reduce:transition-none [&>svg]:size-3.5',
        ].join(' ')}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="lucide lucide-check [stroke-width:var(--rui-icon-dot-stroke-width)] group-data-indeterminate/checkbox:hidden"
        >
          <path pathLength={1} className="rui-motion-stroke-draw" d="M20 6 9 17l-5-5" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="lucide lucide-minus hidden [stroke-width:var(--rui-icon-dot-stroke-width)] group-data-indeterminate/checkbox:block"
        >
          <path pathLength={1} className="rui-motion-stroke-draw" d="M5 12h14" />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
