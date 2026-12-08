import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '../primitives/button.js';
import { cn } from '../lib/utils.js';
import { panelSurfaceClassName } from '../recipes/index.js';

export type ActivityTimelineTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface ActivityTimelineLane {
  id: string;
  label: string;
  icon?: ReactNode;
}

export interface ActivityTimelineEvent {
  id: string;
  lane: string;
  label: string;
  /** A point or an interval, in milliseconds. */
  start: number;
  end?: number;
  tone?: ActivityTimelineTone;
}

export interface ActivityTimelineRange {
  start: number;
  end: number;
}

export interface ActivityTimelineProps {
  lanes: readonly ActivityTimelineLane[];
  events: readonly ActivityTimelineEvent[];
  range?: ActivityTimelineRange;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string) => void;
  formatTime?: (milliseconds: number) => string;
  renderDetails?: (event: ActivityTimelineEvent) => ReactNode;
  label?: string;
  emptyMessage?: ReactNode;
  className?: string;
}

interface PositionedEvent {
  event: ActivityTimelineEvent;
  start: number;
  end: number;
  track: number;
}

const toneClass: Record<ActivityTimelineTone, string> = {
  neutral: 'border-border bg-muted text-foreground',
  info: 'border-info/35 bg-info-soft text-info',
  success: 'border-success/35 bg-success-soft text-success',
  warning: 'border-warning/35 bg-warning-soft text-warning',
  danger: 'border-destructive/35 bg-destructive-soft text-destructive',
};

function endTime(event: ActivityTimelineEvent) {
  return Number.isFinite(event.end) ? Math.max(event.start, event.end!) : event.start;
}

function activityLayout(
  lanes: readonly ActivityTimelineLane[],
  events: readonly ActivityTimelineEvent[],
  range?: ActivityTimelineRange,
) {
  const ids = new Set(lanes.map((lane) => lane.id));
  const sorted = events
    .filter((event) => ids.has(event.lane) && Number.isFinite(event.start))
    .sort((left, right) => left.start - right.start);
  const validRange =
    range && Number.isFinite(range.start) && Number.isFinite(range.end) && range.end > range.start
      ? range
      : undefined;
  const from = validRange?.start ?? sorted[0]?.start ?? 0;
  const last = sorted.reduce((max, event) => Math.max(max, endTime(event)), from);
  const to = validRange?.end ?? Math.max(last, from + 1);
  const visible = sorted.filter((event) => event.start <= to && endTime(event) >= from);
  const fraction = (time: number) => Math.max(0, Math.min(1, (time - from) / (to - from)));
  const byLane = new Map<string, PositionedEvent[]>();
  for (const event of visible) {
    const positions = byLane.get(event.lane) ?? [];
    positions.push({
      event,
      start: fraction(event.start),
      end: fraction(endTime(event)),
      track: 0,
    });
    byLane.set(event.lane, positions);
  }
  for (const positions of byLane.values()) {
    const ends: number[] = [];
    for (const position of positions) {
      // Leave enough room to reach a short event using the pointer as well as the keyboard.
      const start = Math.min(position.start, 0.94);
      const free = ends.findIndex((end) => end <= start);
      position.track = free === -1 ? ends.length : free;
      ends[position.track] = Math.max(position.end, start + 0.06);
    }
  }
  return { from, to, visible, byLane };
}

/** A time-proportional, keyboard-accessible view of activity across parallel lanes. */
export function ActivityTimeline({
  lanes,
  events,
  range,
  value,
  defaultValue = null,
  onValueChange,
  formatTime,
  renderDetails,
  label = '活动时间线',
  emptyMessage = '该时间范围内没有活动',
  className,
}: ActivityTimelineProps) {
  const detailsId = useId();
  const [internal, setInternal] = useState(defaultValue);
  const [focusId, setFocusId] = useState<string>();
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const { from, to, visible, byLane } = useMemo(
    () => activityLayout(lanes, events, range),
    [lanes, events, range],
  );
  const selected = visible.find((event) => event.id === (value === undefined ? internal : value));
  const activeId =
    visible.find((event) => event.id === focusId)?.id ?? selected?.id ?? visible[0]?.id;
  const time =
    formatTime ??
    ((milliseconds: number) => `${Number(((milliseconds - from) / 1000).toFixed(2))} 秒`);
  const describeTime = (event: ActivityTimelineEvent) =>
    endTime(event) > event.start
      ? `${time(event.start)} – ${time(endTime(event))}`
      : time(event.start);

  function choose(id: string) {
    if (value === undefined) setInternal(id);
    onValueChange?.(id);
  }

  function navigate(keyEvent: KeyboardEvent<HTMLButtonElement>, id: string) {
    const position = visible.findIndex((event) => event.id === id);
    const keys: Record<string, number> = {
      Home: 0,
      End: visible.length - 1,
      ArrowLeft: position - 1,
      ArrowRight: position + 1,
    };
    const target = keys[keyEvent.key];
    if (target === undefined) return;
    keyEvent.preventDefault();
    const next = visible[Math.max(0, Math.min(visible.length - 1, target))];
    if (next) refs.current.get(next.id)?.focus();
  }

  return (
    <section
      data-slot="activity-timeline"
      aria-label={label}
      className={cn(
        'min-w-0 overflow-hidden rounded-[var(--rui-radius-surface)] text-sm',
        panelSurfaceClassName,
        className,
      )}
    >
      {visible.length ? (
        <div data-slot="activity-timeline-viewport" className="isolate overflow-x-auto">
          <div className="min-w-[var(--rui-container-lg)]">
            <div
              className="flex border-b border-border text-xs text-muted-foreground"
              aria-hidden="true"
            >
              <div className="sticky start-0 z-[var(--rui-z-sticky)] w-24 shrink-0 bg-[var(--rui-surface)]" />
              <div className="flex min-w-0 flex-1 justify-between px-2 py-1 tabular-nums">
                {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
                  <span key={tick}>{time(from + (to - from) * tick)}</span>
                ))}
              </div>
            </div>
            {lanes.map((lane) => {
              const laneEvents = byLane.get(lane.id) ?? [];
              const count = laneEvents.reduce((max, event) => Math.max(max, event.track + 1), 1);
              return (
                <div
                  key={lane.id}
                  role="group"
                  aria-label={lane.label}
                  className="flex border-b border-border last:border-b-0"
                >
                  <div
                    className="sticky start-0 z-[var(--rui-z-sticky)] flex w-24 shrink-0 items-center gap-1.5 border-e border-border bg-[var(--rui-surface)] px-2 font-medium"
                    title={lane.label}
                  >
                    {lane.icon && (
                      <span aria-hidden="true" className="shrink-0 text-muted-foreground">
                        {lane.icon}
                      </span>
                    )}
                    <span className="truncate">{lane.label}</span>
                  </div>
                  <div
                    className="relative min-w-0 flex-1 py-1"
                    style={{
                      minBlockSize: `calc(${count} * var(--rui-control-height-sm) + 2 * var(--rui-space-1))`,
                    }}
                  >
                    {laneEvents.map(({ event, start, end, track }) => {
                      const spoken = `${event.label} · ${describeTime(event)}`;
                      const isSelected = selected?.id === event.id;
                      return (
                        <Button
                          key={event.id}
                          ref={(node) => {
                            if (node) refs.current.set(event.id, node);
                            else refs.current.delete(event.id);
                          }}
                          variant="outline"
                          size="xs"
                          data-slot="activity-timeline-event"
                          type="button"
                          tabIndex={activeId === event.id ? 0 : -1}
                          aria-label={spoken}
                          aria-pressed={isSelected}
                          aria-controls={isSelected ? detailsId : undefined}
                          title={spoken}
                          className={cn(
                            'absolute min-w-0 justify-start px-1.5 font-normal hover:brightness-110 aria-pressed:ring-1 aria-pressed:ring-ring',
                            toneClass[event.tone ?? 'neutral'],
                          )}
                          style={{
                            insetInlineStart: `${Math.min(start, 0.94) * 100}%`,
                            insetBlockStart: `calc(var(--rui-space-1) + ${track} * var(--rui-control-height-sm))`,
                            inlineSize: `${Math.max(end - Math.min(start, 0.94), 0.06) * 100}%`,
                          }}
                          onFocus={() => setFocusId(event.id)}
                          onKeyDown={(keyEvent) => navigate(keyEvent, event.id)}
                          onClick={() => choose(event.id)}
                        >
                          <span className="min-w-0 truncate">{event.label}</span>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <p role="status" className="p-[var(--rui-content-padding)] text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      )}
      {selected && (
        <div
          id={detailsId}
          className="border-t border-border px-[var(--rui-content-padding)] py-[var(--rui-cell-padding-y)]"
        >
          {renderDetails ? (
            renderDetails(selected)
          ) : (
            <output className="flex flex-wrap items-center justify-between gap-2">
              <span>{selected.label}</span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {describeTime(selected)}
              </span>
            </output>
          )}
        </div>
      )}
    </section>
  );
}
