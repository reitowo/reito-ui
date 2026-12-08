'use client';
import { focusRingClassName, selectionMarkClassName } from '../recipes/index.js';
import { useThemeColor, type ThemeColor } from '../theme.js';

import { Radio as RadioPrimitive } from '@base-ui/react/radio';
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group';
import { mergeStateClassName } from '../lib/utils.js';

function RadioGroup({
  className,
  color,
  style,
  ...props
}: Omit<RadioGroupPrimitive.Props, 'color'> & { color?: ThemeColor }) {
  const colorStyle = useThemeColor(color);
  return (
    <RadioGroupPrimitive
      data-rui-color={color}
      style={
        typeof style === 'function'
          ? (state) => ({ ...colorStyle, ...style(state) })
          : { ...colorStyle, ...style }
      }
      data-slot="radio-group"
      className={mergeStateClassName(className, 'grid w-full gap-[var(--rui-content-gap-sm)]')}
      {...props}
    />
  );
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={mergeStateClassName(className, [
        // Layout
        'group/radio-group-item peer relative flex aspect-square size-4 shrink-0',
        // Surface
        'rounded-full',
        selectionMarkClassName,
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
        'data-checked:border-primary data-checked:bg-background data-checked:text-primary data-checked:shadow-[var(--rui-control-elevation)]',
        // Keyboard focus
        'group-has-[:focus-visible]/field-label:data-checked:border-primary',
        // Dark theme
        'dark:data-checked:bg-background',
      ])}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex size-4 items-center justify-center"
      >
        <span className="rui-motion-pop absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
}

export { RadioGroup, RadioGroupItem };
