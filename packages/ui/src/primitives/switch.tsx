import {
  fieldElevationClassName,
  fieldTransitionClassName,
  focusRingClassName,
  thumbElevationClassName,
} from '../recipes/index.js';
import { useThemeColor, type ThemeColor } from '../theme.js';
import { Switch as SwitchPrimitive } from '@base-ui/react/switch';
import { cn, mergeStateClassName } from '../lib/utils.js';

function Switch({
  className,
  color,
  style,
  size = 'default',
  ...props
}: Omit<SwitchPrimitive.Root.Props, 'color'> & { color?: ThemeColor } & {
  size?: 'sm' | 'default';
}) {
  const colorStyle = useThemeColor(color);
  return (
    <SwitchPrimitive.Root
      data-rui-color={color}
      style={
        typeof style === 'function'
          ? (state) => ({ ...colorStyle, ...style(state) })
          : { ...colorStyle, ...style }
      }
      data-slot="switch"
      data-size={size}
      className={mergeStateClassName(className, [
        // Layout
        'peer group/switch relative inline-flex h-[var(--switch-track-height)] w-[var(--switch-track-width)] shrink-0 items-center',
        'data-[size=default]:[--switch-track-height:var(--rui-switch-height)] data-[size=default]:[--switch-track-width:var(--rui-switch-width)] data-[size=default]:[--switch-thumb-size:var(--rui-switch-thumb)]',
        'data-[size=sm]:[--switch-track-height:var(--rui-switch-height-sm)] data-[size=sm]:[--switch-track-width:var(--rui-switch-width-sm)] data-[size=sm]:[--switch-thumb-size:var(--rui-switch-thumb-sm)]',
        // Surface
        'rounded-full border border-transparent ps-[calc((var(--switch-track-height)-var(--switch-thumb-size))/2-var(--rui-border-width))]',
        fieldElevationClassName,
        // Motion
        fieldTransitionClassName,
        // Surface
        'outline-none',
        // Keyboard focus
        'group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0',
        // Layout
        'after:absolute after:-inset-x-3 after:-inset-y-2',
        // Keyboard focus
        focusRingClassName,
        // Validation state
        'rui-validation',
        // Component state
        'data-checked:bg-primary data-unchecked:border-[var(--rui-border-strong)] data-unchecked:bg-[var(--rui-switch-groove)]',
        'forced-colors:forced-color-adjust-none forced-colors:border-[ButtonText] forced-colors:bg-[Canvas] forced-colors:data-checked:border-[Highlight] forced-colors:data-checked:bg-[Highlight] forced-colors:data-unchecked:border-[ButtonText] forced-colors:data-unchecked:bg-[Canvas]',
        // Disabled state
        'data-disabled:cursor-not-allowed data-disabled:opacity-[var(--rui-opacity-disabled)]',
      ])}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn([
          // Layout
          'pointer-events-none relative block size-[var(--switch-thumb-size)] shrink-0',
          'top-[calc((var(--switch-thumb-size)-var(--switch-track-height))*var(--rui-switch-thumb-rise)/2)]',
          'forced-colors:top-0',
          // Surface
          'rounded-full bg-[var(--rui-control-thumb)] data-checked:bg-[var(--rui-on-primary)]',
          thumbElevationClassName,
          // Motion
          'transition-[translate,background-color] duration-[var(--rui-motion-duration)] ease-[var(--rui-motion-easing-emphasized)] motion-reduce:transition-none',
          // Component state
          'data-checked:translate-x-[calc(var(--switch-track-width)-var(--switch-track-height))] rtl:data-checked:translate-x-[calc(var(--switch-track-height)-var(--switch-track-width))]',
          'forced-colors:bg-[ButtonText] forced-colors:data-checked:bg-[HighlightText]',
        ])}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
