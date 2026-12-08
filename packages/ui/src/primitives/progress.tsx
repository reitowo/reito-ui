import { useThemeColor, type ThemeColor } from '../theme.js';
import { Progress as ProgressPrimitive } from '@base-ui/react/progress';
import { fieldElevationClassName } from '../recipes/index.js';
import { mergeStateClassName } from '../lib/utils.js';

function Progress({
  className,
  color,
  style,
  children,
  value,
  ...props
}: Omit<ProgressPrimitive.Root.Props, 'color'> & { color?: ThemeColor }) {
  const colorStyle = useThemeColor(color);
  return (
    <ProgressPrimitive.Root
      value={value}
      data-rui-color={color}
      style={
        typeof style === 'function'
          ? (state) => ({ ...colorStyle, ...style(state) })
          : { ...colorStyle, ...style }
      }
      data-slot="progress"
      className={mergeStateClassName(className, 'flex flex-wrap gap-3')}
      {...props}
    >
      {children}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  );
}

function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      className={mergeStateClassName(
        className,
        'relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted',
        fieldElevationClassName,
      )}
      data-slot="progress-track"
      {...props}
    />
  );
}

function ProgressIndicator({ className, ...props }: ProgressPrimitive.Indicator.Props) {
  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      className={mergeStateClassName(
        className,
        'h-full bg-primary transition-[width] duration-[var(--rui-motion-duration)] ease-[var(--rui-motion-easing)] motion-reduce:transition-none',
      )}
      {...props}
    />
  );
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      className={mergeStateClassName(className, 'text-sm font-medium')}
      data-slot="progress-label"
      {...props}
    />
  );
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      className={mergeStateClassName(
        className,
        'ml-auto text-sm text-muted-foreground tabular-nums',
      )}
      data-slot="progress-value"
      {...props}
    />
  );
}

export { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue };
