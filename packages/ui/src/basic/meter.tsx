import * as React from 'react';
import { useId, type ReactNode } from 'react';
import { Meter as MeterPrimitive } from '@base-ui/react/meter';
import { AlertTriangle } from 'lucide-react';
import { fieldElevationClassName } from '../recipes/index.js';
import { cn } from '../lib/utils.js';

export type MeterTone = 'default' | 'accent' | 'success' | 'warning' | 'danger' | 'muted';

export interface MeterSegment {
  id: string;
  label: string;
  value: number;
  valueLabel?: ReactNode;
  description?: ReactNode;
  tone?: MeterTone;
}

export interface SegmentedMeterProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  label: string;
  items: readonly MeterSegment[];
  max?: number;
  valueLabel?: ReactNode;
  description?: ReactNode;
  emptyLabel?: ReactNode;
  overflowLabel?: (amount: number) => ReactNode;
  showLegend?: boolean;
  legendPosition?: 'start' | 'end';
  formatValue?: (value: number) => ReactNode;
}

export interface SingleMeterProps
  extends Omit<MeterPrimitive.Root.Props, 'children' | 'className'> {
  label: string;
  description?: ReactNode;
  valueLabel?: ReactNode;
  tone?: 'default' | 'success' | 'warning' | 'danger';
  className?: string;
  items?: undefined;
}

export type MeterProps = SingleMeterProps | SegmentedMeterProps;

export interface ProgressGroupProps extends SegmentedMeterProps {
  indeterminate?: boolean;
}

const toneClasses: Record<MeterTone, string> = {
  default: 'bg-primary',
  accent: 'bg-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-destructive',
  muted: 'bg-muted-foreground',
};

const dotClasses: Record<MeterTone, string> = {
  ...toneClasses,
  accent: 'bg-accent ring-1 ring-border',
};

const finite = (value: number, fallback: number) => (Number.isFinite(value) ? value : fallback);

function SegmentedGroup({
  kind,
  indeterminate = false,
  label,
  items,
  max = 100,
  valueLabel,
  description,
  emptyLabel = '暂无用量',
  overflowLabel = (amount) => `超出 ${amount}`,
  showLegend = true,
  legendPosition = 'end',
  formatValue = (value) => value,
  className,
  ...props
}: SegmentedMeterProps & { kind: 'meter' | 'progressbar'; indeterminate?: boolean }) {
  const generatedId = useId();
  const labelId = `${generatedId}-label`;
  const descriptionId = `${generatedId}-description`;
  const safeMax = Math.max(1, finite(max, 100));
  const values = items.map((item) => Math.max(0, finite(item.value, 0)));
  const total = values.reduce((sum, value) => sum + value, 0);
  const current = Math.min(safeMax, total);
  const overflow = Math.max(0, total - safeMax);
  const empty = total === 0;
  const resolvedValueLabel = valueLabel ?? (
    <>
      {formatValue(total)} / {formatValue(safeMax)}
    </>
  );
  const valueText =
    typeof resolvedValueLabel === 'string' || typeof resolvedValueLabel === 'number'
      ? String(resolvedValueLabel)
      : `${total} / ${safeMax}`;
  const legend = showLegend && (
    <ul
      data-slot={`${kind}-group-legend`}
      className="grid min-w-0 gap-[var(--rui-space-1)] text-xs sm:grid-cols-2"
    >
      {items.map((item, index) => (
        <li key={item.id} className="flex min-w-0 items-start gap-[var(--rui-space-2)]">
          <span
            aria-hidden="true"
            className={cn('mt-1 size-2 shrink-0 rounded-full', dotClasses[item.tone ?? 'default'])}
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-foreground">{item.label}</span>
            {item.description && (
              <span className="block truncate text-muted-foreground">{item.description}</span>
            )}
          </span>
          <span className="shrink-0 tabular-nums text-muted-foreground">
            {item.valueLabel ?? formatValue(values[index] ?? 0)}
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <div
      {...props}
      role={kind}
      aria-labelledby={labelId}
      aria-describedby={description ? descriptionId : undefined}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={kind === 'progressbar' && indeterminate ? undefined : current}
      aria-valuetext={kind === 'progressbar' && indeterminate ? '进行中，进度未知' : valueText}
      aria-busy={(kind === 'progressbar' && indeterminate) || undefined}
      data-slot={`${kind}-group`}
      data-empty={empty || undefined}
      data-overflow={overflow > 0 || undefined}
      className={cn('grid min-w-0 gap-[var(--rui-content-gap-sm)] text-sm', className)}
    >
      <div className="flex min-w-0 items-center justify-between gap-[var(--rui-space-2)]">
        <span id={labelId} className="min-w-0 truncate font-medium">
          {label}
        </span>
        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
          {indeterminate && kind === 'progressbar' ? '进行中' : resolvedValueLabel}
        </span>
      </div>
      {legendPosition === 'start' && legend}
      <div
        data-slot={`${kind}-group-track`}
        aria-hidden="true"
        className={cn(
          'flex h-2 min-w-0 overflow-hidden rounded-full bg-muted',
          fieldElevationClassName,
        )}
      >
        {indeterminate && kind === 'progressbar' ? (
          <span className="h-full w-1/3 rounded-full bg-primary motion-safe:animate-pulse motion-reduce:animate-none" />
        ) : (
          items.map((item, index) => {
            const width = (Math.max(0, values[index] ?? 0) / safeMax) * 100;
            return width > 0 ? (
              <span
                key={item.id}
                data-slot={`${kind}-group-segment`}
                data-tone={item.tone ?? 'default'}
                className={cn('h-full shrink-0', toneClasses[item.tone ?? 'default'])}
                style={{ width: `${width}%` }}
              />
            ) : null;
          })
        )}
      </div>
      {empty && (
        <span data-slot={`${kind}-group-empty`} className="text-xs text-muted-foreground">
          {emptyLabel}
        </span>
      )}
      {overflow > 0 && (
        <span
          data-slot={`${kind}-group-overflow`}
          className="flex items-center gap-[var(--rui-space-1)] text-xs text-warning"
        >
          <AlertTriangle aria-hidden="true" className="size-3.5 shrink-0" />
          {overflowLabel(overflow)}
        </span>
      )}
      {legendPosition === 'end' && legend}
      {description && (
        <p id={descriptionId} className="text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}

/** A bounded measurement (single scalar or segmented composition), not asynchronous task progress. */
export function Meter(props: MeterProps) {
  const descriptionId = useId();
  if ('items' in props && props.items !== undefined) {
    return <SegmentedGroup {...props} kind="meter" />;
  }
  const { label, description, valueLabel, tone = 'default', className, ...rest } = props;
  const indicator = {
    default: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-destructive',
  }[tone];
  return (
    <MeterPrimitive.Root
      data-slot="meter"
      {...rest}
      aria-describedby={
        [rest['aria-describedby'], description ? descriptionId : ''].filter(Boolean).join(' ') ||
        undefined
      }
      aria-valuetext={
        rest['aria-valuetext'] ?? (typeof valueLabel === 'string' ? valueLabel : undefined)
      }
      className={cn('grid min-w-0 gap-2 text-sm', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <MeterPrimitive.Label className="font-medium">{label}</MeterPrimitive.Label>
        <MeterPrimitive.Value className="text-xs tabular-nums text-muted-foreground">
          {valueLabel === undefined ? undefined : () => valueLabel}
        </MeterPrimitive.Value>
      </div>
      <MeterPrimitive.Track
        className={cn('h-1.5 overflow-hidden rounded-full bg-muted', fieldElevationClassName)}
      >
        <MeterPrimitive.Indicator
          className={cn('h-full rounded-full transition-[width]', indicator)}
        />
      </MeterPrimitive.Track>
      {description && (
        <p id={descriptionId} className="text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </MeterPrimitive.Root>
  );
}

/** Segmented task completion. Use indeterminate when the host cannot estimate completion. */
export function ProgressGroup({ indeterminate, ...props }: ProgressGroupProps) {
  return <SegmentedGroup {...props} kind="progressbar" indeterminate={indeterminate} />;
}
