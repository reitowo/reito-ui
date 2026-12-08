import { useState, type ComponentProps } from 'react';
import type { DateRange, PropsBase } from 'react-day-picker';
import { zhCN } from 'react-day-picker/locale';
import { CalendarGrid } from './date-picker-calendar.js';
import { DateField, type DateFieldProps } from './date-picker-date.js';
import { TimeField, type TimeFieldProps } from './date-picker-time.js';
import { DateTimeField, type DateTimeFieldProps } from './date-picker-datetime.js';
import { DateRangeField, type DateRangeFieldProps } from './date-picker-range.js';
import { DateTimeRangeField, type DateTimeRangeFieldProps } from './date-picker-datetime-range.js';

export { formatLocalDate, parseLocalDate } from './date-picker-date.js';
export type { DateOrder, DateSegment } from './date-picker-date.js';
export { formatTimeValue, parseTimeValue } from './date-picker-time.js';
export type { TimeValue, TimePrecision } from './date-picker-time.js';
export {
  compareLocalDateTime,
  formatLocalDateTime,
  parseLocalDateTime,
} from './date-picker-datetime.js';
export type { LocalDateTimeValue } from './date-picker-datetime.js';
export { defaultDateRangePresets } from './date-picker-range.js';
export type {
  DateRangePreset,
  DateRangePresetContext,
  DateRangeFormat,
} from './date-picker-range.js';
export {
  serializeDateTimeRange,
  parseDateTimeRange,
  validateDateTimeRange,
  isSupportedTimeZone,
} from './date-picker-datetime-range.js';
export type {
  DateTimeRangeValue,
  DateTimeRangeSerializationOptions,
  DateTimeRangeValidationOptions,
  ParsedDateTimeRange,
} from './date-picker-datetime-range.js';
export type { DateRange } from 'react-day-picker';

type LabeledField<T> = Omit<T, 'label'> & { label?: string; inline?: false };
type InlineCalendarProps<T> = Omit<PropsBase, 'mode'> & {
  inline: true;
  label?: string;
  buttonVariant?: ComponentProps<typeof CalendarGrid>['buttonVariant'];
  value?: T;
  defaultValue?: T;
  onValueChange?: (next: T | undefined) => void;
};
type InlineDay = InlineCalendarProps<Date> & { mode?: 'date' };
type InlineMultiple = InlineCalendarProps<Date[]> & {
  mode: 'multiple';
  min?: number;
  max?: number;
};
type InlineRange = InlineCalendarProps<DateRange> & {
  mode: 'range';
  min?: number;
  max?: number;
  excludeDisabled?: boolean;
  resetOnSelect?: boolean;
};

export type DatePickerProps =
  | (LabeledField<DateFieldProps> & {
      /** @default 'date' */
      mode?: 'date';
    })
  | (LabeledField<TimeFieldProps> & { mode: 'time' })
  | (LabeledField<DateTimeFieldProps> & { mode: 'datetime' })
  | (DateRangeFieldProps & { inline?: false; mode: 'range' })
  | (DateTimeRangeFieldProps & { inline?: false; mode: 'datetime-range' })
  | InlineDay
  | InlineMultiple
  | InlineRange;

function useCalendarSelection<T>(props: InlineCalendarProps<T>) {
  const [internal, setInternal] = useState(props.defaultValue);
  const controlled = 'value' in props;
  const { value, defaultValue, onValueChange, inline, label, ...calendar } = props;
  return {
    locale: zhCN,
    'aria-label': label ?? '日期',
    ...calendar,
    selected: controlled ? value : internal,
    onSelect(next: T | undefined) {
      if (!controlled) setInternal(next);
      onValueChange?.(next);
    },
  };
}

function InlineDayPicker(props: InlineDay) {
  return <CalendarGrid {...useCalendarSelection<Date>(props)} mode="single" />;
}
function InlineMultiplePicker(props: InlineMultiple) {
  return <CalendarGrid {...useCalendarSelection<Date[]>(props)} mode="multiple" />;
}
function InlineRangePicker(props: InlineRange) {
  return <CalendarGrid {...useCalendarSelection<DateRange>(props)} mode="range" />;
}

export function DatePicker(props: DatePickerProps) {
  if (props.inline) {
    if (props.mode === 'multiple') return <InlineMultiplePicker {...props} />;
    if (props.mode === 'range') return <InlineRangePicker {...props} />;
    return <InlineDayPicker {...props} />;
  }
  switch (props.mode) {
    case 'time':
      return <TimeField {...props} label={props.label ?? '时间'} />;
    case 'datetime':
      return <DateTimeField {...props} label={props.label ?? '日期时间'} />;
    case 'range':
      return <DateRangeField {...props} />;
    case 'datetime-range':
      return <DateTimeRangeField {...props} />;
    default:
      return <DateField {...props} label={props.label ?? '日期'} />;
  }
}
