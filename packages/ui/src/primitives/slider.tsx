import {
  fieldElevationClassName,
  focusRingBorderlessClassName,
  thumbElevationClassName,
} from '../recipes/index.js';
import { useThemeColor, type ThemeColor } from '../theme.js';
import { Slider as SliderPrimitive } from '@base-ui/react/slider';
import { cn, mergeStateClassName } from '../lib/utils.js';

function Slider({
  className,
  color,
  variant = 'default',
  style,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: Omit<SliderPrimitive.Root.Props, 'color'> & {
  color?: ThemeColor;
  variant?: 'default' | 'filled';
}) {
  const colorStyle = useThemeColor(color);
  const _values = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : typeof value === 'number' || typeof defaultValue === 'number'
        ? [value ?? defaultValue]
        : [min, max];

  return (
    <SliderPrimitive.Root
      className={mergeStateClassName(className, 'data-horizontal:w-full data-vertical:h-full')}
      data-rui-color={color}
      style={
        typeof style === 'function'
          ? (state) => ({ ...colorStyle, ...style(state) })
          : { ...colorStyle, ...style }
      }
      data-slot="slider"
      data-variant={variant}
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
    >
      <SliderPrimitive.Control className="relative flex w-full touch-none items-center select-none data-disabled:opacity-[var(--rui-opacity-disabled)] data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className={cn(
            'relative grow overflow-hidden select-none data-horizontal:w-full data-vertical:h-full',
            fieldElevationClassName,
            variant === 'filled'
              ? 'rounded-[var(--rui-radius-control)] bg-background inset-ring inset-ring-border data-horizontal:h-[var(--rui-control-height-xs)] data-vertical:w-[var(--rui-control-height-xs)]'
              : 'rounded-full bg-muted data-horizontal:h-1 data-vertical:w-1',
          )}
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="bg-primary select-none data-horizontal:h-full data-vertical:w-full"
          />
        </SliderPrimitive.Track>
        {Array.from({ length: _values.length }, (_, index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            index={index}
            aria-label={
              props['aria-label']
                ? `${props['aria-label']}${_values.length > 1 ? ` ${index + 1}` : ''}`
                : undefined
            }
            aria-labelledby={props['aria-labelledby']}
            className={cn([
              // Layout
              'relative block shrink-0',
              // Surface
              thumbElevationClassName,
              variant === 'filled'
                ? 'cursor-grab rounded-full border border-ring bg-[var(--rui-control-thumb)] ring-ring/50 active:cursor-grabbing data-horizontal:h-4 data-horizontal:w-2.5 data-vertical:h-2.5 data-vertical:w-4'
                : 'size-3 rounded-full border border-ring bg-[var(--rui-control-thumb)] ring-ring/50',
              // Motion
              'transition-[color,box-shadow] duration-[var(--rui-motion-duration)] ease-[var(--rui-motion-easing)] motion-reduce:transition-none',
              // Layout
              'select-none after:absolute',
              variant === 'filled' ? 'after:-inset-3' : 'after:-inset-2',
              // Pointer interaction
              'hover:ring-[length:var(--rui-outline-width)]',
              // Keyboard focus
              focusRingBorderlessClassName,
              // Pointer interaction
              'active:ring-[length:var(--rui-outline-width)]',
              // Disabled state
              'disabled:pointer-events-none disabled:opacity-[var(--rui-opacity-disabled)]',
            ])}
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export { Slider };
