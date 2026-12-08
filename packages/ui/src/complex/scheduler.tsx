import { focusRingInsetClassName } from '../recipes/index.js';
import { useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Calendar, { type CalendarRef, type EventApi } from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import zhCn from '@fullcalendar/react/locales/zh-cn';
import { schedulerTheme } from './scheduler-theme.js';
import { Button } from '../primitives/button.js';
import { Input } from '../primitives/input.js';
import { Field, FieldLabel } from '../primitives/field.js';
import { cn } from '../lib/utils.js';
import {
  validateSchedulerEvent,
  validateSchedulerEvents,
  type SchedulerChange,
  type SchedulerEvent,
  type SchedulerView,
} from './scheduler-model.js';
export type { SchedulerEvent, SchedulerChange, SchedulerView } from './scheduler-model.js';

type CalendarProps = ComponentProps<typeof Calendar>;
export type SchedulerTimeGrid = Pick<
  CalendarProps,
  'slotMinTime' | 'slotMaxTime' | 'slotDuration' | 'snapDuration' | 'allDaySlot' | 'businessHours'
>;

export interface SchedulerRange {
  start: string;
  end: string;
  allDay: boolean;
}

export interface SchedulerEditorState {
  event: SchedulerEvent;
  disabled: boolean;
  pending: boolean;
  onChange: (event: SchedulerEvent) => void;
  onSave: () => void;
  onClose: () => void;
}

export interface SchedulerLabels {
  day: string;
  week: string;
  month: string;
  today: string;
  previous: string;
  next: string;
  empty: string;
  loading: string;
  saving: string;
  retry: string;
  editor: string;
  title: string;
  start: string;
  end: string;
  exclusiveEnd: string;
  localTime: string;
  save: string;
  close: string;
}

export interface SchedulerProps {
  label: string;
  events: readonly SchedulerEvent[];
  date?: string;
  defaultDate?: string;
  view?: SchedulerView;
  defaultView?: SchedulerView;
  views?: readonly SchedulerView[];
  locale?: CalendarProps['locale'];
  locales?: CalendarProps['locales'];
  labels?: Partial<SchedulerLabels>;
  timeZone?: 'UTC' | 'local';
  firstDay?: CalendarProps['firstDay'];
  weekends?: boolean;
  timeGrid?: SchedulerTimeGrid;
  readOnly?: boolean;
  loading?: boolean;
  error?: string;
  onEventChange?: (change: SchedulerChange) => void | Promise<void>;
  onDateChange?: (date: string) => void;
  onViewChange?: (view: SchedulerView) => void;
  onSlotSelect?: (range: SchedulerRange) => void;
  onVisibleRangeChange?: (range: Omit<SchedulerRange, 'allDay'>, view: SchedulerView) => void;
  onEventOpen?: (event: SchedulerEvent) => void;
  renderEvent?: (
    event: SchedulerEvent,
    state: { timeText: string; start: boolean; end: boolean },
  ) => ReactNode;
  renderEditor?: (state: SchedulerEditorState) => ReactNode;
  className?: string;
}
const viewNames = { day: 'timeGridDay', week: 'timeGridWeek', month: 'dayGridMonth' };
const allViews: readonly SchedulerView[] = ['day', 'week', 'month'];
const chinese: SchedulerLabels = {
  day: '日',
  week: '周',
  month: '月',
  today: '今天',
  previous: '上一时段',
  next: '下一时段',
  empty: '暂无排程事件',
  loading: '正在加载排程…',
  saving: '正在保存…',
  retry: '重试保存',
  editor: '编辑事件',
  title: '标题',
  start: '开始',
  end: '结束',
  exclusiveEnd: '日期不含结束日',
  localTime: '本地时间',
  save: '保存事件',
  close: '关闭编辑',
};
const english: SchedulerLabels = {
  day: 'Day',
  week: 'Week',
  month: 'Month',
  today: 'Today',
  previous: 'Previous period',
  next: 'Next period',
  empty: 'No scheduled events',
  loading: 'Loading calendar…',
  saving: 'Saving…',
  retry: 'Retry save',
  editor: 'Edit event',
  title: 'Title',
  start: 'Start',
  end: 'End',
  exclusiveEnd: 'End date exclusive',
  localTime: 'Local time',
  save: 'Save event',
  close: 'Close editor',
};
const plugins = [dayGridPlugin, timeGridPlugin, interactionPlugin];
const fromApi = (event: EventApi, previous: SchedulerEvent): SchedulerEvent => ({
  ...previous,
  title: event.title,
  start: event.startStr,
  end: event.endStr,
  allDay: event.allDay,
});
function inputTime(value: string, allDay: boolean, zone: 'UTC' | 'local') {
  if (allDay) return value;
  const date = new Date(value);
  if (zone === 'UTC') return date.toISOString().slice(0, 16);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}T${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
export function Scheduler({
  label,
  events,
  date: dateProp,
  defaultDate,
  view: viewProp,
  defaultView = 'week',
  views = allViews,
  locale = zhCn,
  locales,
  labels,
  timeZone = 'UTC',
  firstDay,
  weekends,
  timeGrid,
  readOnly = false,
  loading = false,
  error,
  onEventChange,
  onDateChange,
  onViewChange,
  onSlotSelect,
  onVisibleRangeChange,
  onEventOpen,
  renderEvent,
  renderEditor,
  className,
}: SchedulerProps) {
  const calendar = useRef<CalendarRef>(null);
  const root = useRef<HTMLElement>(null);
  const busy = useRef(false);
  const reportedRange = useRef('');
  const [internalDate, setInternalDate] = useState(
    () => defaultDate ?? inputTime(new Date().toISOString(), false, timeZone).slice(0, 10),
  );
  const [internalView, setInternalView] = useState(defaultView);
  const allowedViews = views.length ? views : allViews;
  const requestedView = viewProp ?? internalView;
  const view = allowedViews.includes(requestedView) ? requestedView : allowedViews[0]!;
  const date = dateProp ?? internalDate;
  const lang =
    typeof locale === 'string' ? locale : Array.isArray(locale) ? (locale[0] ?? 'en') : locale.code;
  const text = { ...(lang.toLowerCase().startsWith('zh') ? chinese : english), ...labels };
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const [draft, setDraft] = useState<SchedulerEvent | null>(null);
  const [retry, setRetry] = useState<SchedulerChange | null>(null);
  const [title, setTitle] = useState('');
  const problem = error || validateSchedulerEvents(events);
  const eventById = useMemo(() => new Map(events.map((event) => [event.id, event])), [events]);
  const canEdit = !readOnly && !pending && Boolean(onEventChange);
  const calendarEvents = useMemo(
    () => events.map((event) => ({ ...event, editable: canEdit && !event.readOnly })),
    [canEdit, events],
  );
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      for (const node of element.querySelectorAll<HTMLElement>('div')) {
        const style = getComputedStyle(node);
        if (
          (/auto|scroll/.test(style.overflowY) && node.scrollHeight > node.clientHeight) ||
          (/auto|scroll/.test(style.overflowX) && node.scrollWidth > node.clientWidth)
        ) {
          // A focusable generic wrapper breaks grid ownership. Focus its existing cell.
          const target = node.querySelector<HTMLElement>('[role="gridcell"]') ?? node;
          target.tabIndex = 0;
          target.title = `${label}滚动区域`;
          target.classList.add('outline-none', ...focusRingInsetClassName.split(' '));
        }
      }
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(element, { childList: true, subtree: true });
    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    schedule();
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [label]);
  useEffect(() => {
    const api = calendar.current?.getApi();
    if (api && api.view.type !== viewNames[view]) api.changeView(viewNames[view]);
  }, [view]);
  useEffect(() => {
    calendar.current?.getApi().gotoDate(date);
  }, [date]);
  async function save(change: SchedulerChange) {
    if (busy.current || readOnly || change.previous.readOnly || !onEventChange) return;
    const invalid = validateSchedulerEvent(change.event);
    if (invalid) {
      setFailure(invalid);
      return;
    }
    busy.current = true;
    setPending(true);
    setFailure('');
    setRetry(null);
    try {
      await onEventChange(change);
      setDraft(null);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : '保存失败');
      setRetry(change);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  const propose = (event: EventApi, revert: () => void, source: 'move' | 'resize') => {
    const previous = eventById.get(event.id);
    const next = previous && fromApi(event, previous);
    revert(); // Only the host's successful controlled update changes persisted events.
    if (previous && next) void save({ previous, event: next, source });
  };
  const locked = !canEdit || Boolean(draft?.readOnly);
  function saveDraft() {
    if (!draft) return;
    const previous = eventById.get(draft.id);
    if (previous) void save({ previous, event: draft, source: 'edit' });
  }
  return (
    <section
      ref={root}
      data-slot="scheduler"
      aria-label={label}
      className={cn(
        '@container/scheduler grid min-w-0 gap-[var(--rui-content-gap)] text-sm',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-[var(--rui-content-gap-sm)]">
        <h3 className="min-w-0 basis-full font-medium @sm/scheduler:basis-auto @sm/scheduler:flex-1">
          {title || label}
        </h3>
        {allowedViews.map((mode) => (
          <Button
            key={mode}
            size="sm"
            variant={view === mode ? 'secondary' : 'ghost'}
            aria-pressed={view === mode}
            onClick={() => {
              if (viewProp === undefined) setInternalView(mode);
              onViewChange?.(mode);
            }}
          >
            {text[mode]}
          </Button>
        ))}
        <Button
          size="icon-sm"
          variant="outline"
          onClick={() => calendar.current?.getApi().prev()}
          aria-label={text.previous}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button size="sm" variant="outline" onClick={() => calendar.current?.getApi().today()}>
          {text.today}
        </Button>
        <Button
          size="icon-sm"
          variant="outline"
          onClick={() => calendar.current?.getApi().next()}
          aria-label={text.next}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
      {loading ? (
        <p role="status">{text.loading}</p>
      ) : problem ? (
        <p role="alert">{problem}</p>
      ) : (
        <Calendar
          {...schedulerTheme}
          {...timeGrid}
          eventInteractive
          ref={calendar}
          plugins={plugins}
          locale={locale}
          {...(locales !== undefined && { locales })}
          {...(firstDay !== undefined && { firstDay })}
          {...(weekends !== undefined && { weekends })}
          initialView={viewNames[view]}
          initialDate={date}
          timeZone={timeZone}
          headerToolbar={false}
          events={calendarEvents}
          editable={canEdit}
          selectable={!readOnly && !pending && Boolean(onSlotSelect)}
          select={(info) => {
            onSlotSelect?.({ start: info.startStr, end: info.endStr, allDay: info.allDay });
            info.view.calendar.unselect();
          }}
          eventContent={
            renderEvent
              ? (info) => {
                  const event = eventById.get(info.event.id);
                  return event
                    ? renderEvent(event, {
                        timeText: info.timeText,
                        start: info.isStart,
                        end: info.isEnd,
                      })
                    : null;
                }
              : undefined
          }
          eventClick={(info) => {
            const event = eventById.get(info.event.id);
            if (event && onEventOpen) onEventOpen(event);
            else setDraft(event ?? null);
            setFailure('');
            setRetry(null);
          }}
          eventDrop={(info) => propose(info.event, info.revert, 'move')}
          eventResize={(info) => propose(info.event, info.revert, 'resize')}
          datesSet={(info) => {
            setTitle(info.view.title);
            const range = `${view}/${info.startStr}/${info.endStr}`;
            if (range !== reportedRange.current) {
              reportedRange.current = range;
              onVisibleRangeChange?.({ start: info.startStr, end: info.endStr }, view);
            }
            const current = calendar.current?.getApi().getDate();
            if (current) {
              const next = inputTime(current.toISOString(), false, timeZone).slice(0, 10);
              if (next !== date) {
                if (dateProp === undefined) setInternalDate(next);
                onDateChange?.(next);
              }
            }
          }}
        />
      )}
      {!loading && !problem && !events.length && (
        <p role="status" className="text-muted-foreground">
          {text.empty}
        </p>
      )}
      {pending && <p role="status">{text.saving}</p>}
      {failure && (
        <div className="flex flex-wrap gap-[var(--rui-content-gap-sm)]">
          <p role="alert" className="text-destructive">
            {failure}
          </p>
          {retry && (
            <Button disabled={pending} onClick={() => void save(retry)}>
              {text.retry}
            </Button>
          )}
        </div>
      )}
      {draft &&
        (renderEditor ? (
          renderEditor({
            event: draft,
            disabled: locked,
            pending,
            onChange: setDraft,
            onSave: saveDraft,
            onClose: () => {
              if (!pending) setDraft(null);
            },
          })
        ) : (
          <form
            aria-label={text.editor}
            className="grid gap-[var(--rui-content-gap-sm)]"
            onSubmit={(event) => {
              event.preventDefault();
              saveDraft();
            }}
          >
            <Field>
              <FieldLabel htmlFor={`${draft.id}-title`}>{text.title}</FieldLabel>
              <Input
                id={`${draft.id}-title`}
                value={draft.title}
                disabled={!!locked}
                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              />
            </Field>
            {(['start', 'end'] as const).map((part) => (
              <Field key={part}>
                <FieldLabel htmlFor={`${draft.id}-${part}`}>
                  {text[part]}
                  {draft.allDay
                    ? part === 'end' && `（${text.exclusiveEnd}）`
                    : `（${timeZone === 'UTC' ? 'UTC' : text.localTime}）`}
                </FieldLabel>
                <Input
                  id={`${draft.id}-${part}`}
                  type={draft.allDay ? 'date' : 'datetime-local'}
                  value={inputTime(draft[part], draft.allDay, timeZone)}
                  disabled={!!locked}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (value)
                      setDraft({
                        ...draft,
                        [part]: draft.allDay
                          ? value
                          : timeZone === 'UTC'
                            ? `${value}:00Z`
                            : new Date(value).toISOString(),
                      });
                  }}
                />
              </Field>
            ))}
            <div className="flex gap-[var(--rui-content-gap-sm)]">
              <Button type="submit" disabled={!!locked}>
                {text.save}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={pending}
                onClick={() => setDraft(null)}
              >
                {text.close}
              </Button>
            </div>
          </form>
        ))}
    </section>
  );
}
