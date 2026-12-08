import { DatePicker } from './date-picker.js';

export function DatePickerDemo({ thumbnail = false }: { thumbnail?: boolean } = {}) {
  const releaseDate = new Date(2026, 8, 7);
  if (thumbnail) return <DatePicker label="交付日期" defaultValue={releaseDate} />;
  return (
    <div className="grid min-w-0 gap-[var(--rui-content-gap)]">
      <DatePicker label="交付日期" defaultValue={releaseDate} />
      <DatePicker mode="time" label="提醒时间" defaultValue={{ hour: 9, minute: 30 }} />
      <DatePicker mode="datetime" label="上线时间" />
      <DatePicker mode="range" label="统计区间" />
      <DatePicker mode="datetime-range" label="维护窗口" />
      <DatePicker inline label="排期日历" defaultMonth={releaseDate} defaultValue={releaseDate} />
    </div>
  );
}
