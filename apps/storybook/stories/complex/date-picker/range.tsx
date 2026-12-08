import { DatePicker, type DatePickerProps } from '../../../../../packages/ui/src/complex/date-picker.js';
import { useArgs } from 'storybook/preview-api';
import { textControl, booleanControl, recipeControl } from '../../feature-controls.js';
import { useState } from 'react';
import type { StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, userEvent, within } from 'storybook/test';

import { enUS, zhCN } from 'react-day-picker/locale';

type ExampleProps = Omit<Extract<DatePickerProps, { mode: 'range'; inline?: false }>, 'mode'>;
function PickerExample(props: ExampleProps) { return <DatePicker mode="range" {...props} />; }
const fixedToday = new Date(2026, 8, 15);
type Story = StoryObj<typeof PickerExample>;
function TransactionExample() {
  const [value, setValue] = useState<ExampleProps['value']>({ from: new Date(2026, 8, 1), to: new Date(2026, 8, 7) });
  const [status, setStatus] = useState('尚未应用');
  return <div className="grid gap-3"><PickerExample value={value} today={fixedToday} onValueChange={(range) => {
    setValue(range);
    setStatus(range?.from && range.to ? `已应用 ${range.from.getMonth()+1} 月 ${range.from.getDate()} 日至 ${range.to.getMonth()+1} 月 ${range.to.getDate()} 日` : '已清除');
  }} /><output role="status">{status}</output></div>;
}
export const Interactive: Story = {
  name: "交互 · 校验、应用与取消",
  render: () => <TransactionExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement); const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: /^日期范围：/ }));
    await fireEvent.change(body.getByLabelText('开始日期'), { target: { value: '2026-09-10' } });
    expect(body.getByRole('alert')).toHaveTextContent('结束日期不能早于开始日期');
    expect(body.getByRole('button', { name: '应用范围' })).toBeDisabled();
    await fireEvent.change(body.getByLabelText('结束日期'), { target: { value: '2026-09-20' } });
    await userEvent.click(body.getByRole('button', { name: '应用范围' }));
    expect(canvas.getByRole('status')).toHaveTextContent('已应用 9 月 10 日至 9 月 20 日');
    await userEvent.click(canvas.getByRole('button', { name: /^日期范围：/ }));
    await fireEvent.change(body.getByLabelText('开始日期'), { target: { value: '2026-09-12' } });
    await userEvent.click(body.getByRole('button', { name: '取消' }));
    expect(canvas.getByRole('status')).toHaveTextContent('已应用 9 月 10 日至 9 月 20 日');
  },
};
export const Disabled: Story = { name: "状态 · 禁用", render: () => <PickerExample value={undefined} onValueChange={() => {}} disabled /> };

function RangeExample({ initial, bounded = false }: { initial?: ExampleProps['value']; bounded?: boolean }) {
  const [range, setRange] = useState(initial);
  return <PickerExample value={range} onValueChange={setRange} minDate={bounded ? new Date(2026, 8, 1) : undefined} maxDate={bounded ? new Date(2026, 8, 30) : undefined} />;
}
export const Default: Story = { name: "已选择日期范围", render: () => <RangeExample initial={{ from: new Date(2026, 8, 1), to: new Date(2026, 8, 7) }} /> };
export const Unselected: Story = { name: "未选择日期范围", render: () => <RangeExample /> };
export const Bounded: Story = { name: "限制可选日期", render: () => <RangeExample initial={{ from: new Date(2026, 8, 1), to: new Date(2026, 8, 7) }} bounded /> };
export const PresetDraft: Story = { name: "常用范围草稿", render: function Render() { const [range, setRange] = useState<ExampleProps['value']>({ from: new Date(2026, 8, 1), to: new Date(2026, 8, 7) }); return <div className="grid gap-[var(--rui-content-gap-sm)]"><PickerExample value={range} onValueChange={setRange} today={fixedToday} /><output data-testid="preset-value" className="text-xs text-muted-foreground">{playgroundDateText(range?.from)} / {playgroundDateText(range?.to)}</output></div>; } };
export const EnglishLocale: Story = { name: "英文 locale 与格式", render: () => <PickerExample label="Reporting period" value={{ from: new Date(2026, 8, 1), to: new Date(2026, 8, 7) }} onValueChange={() => {}} locale={enUS} formatDate={(date, locale) => new Intl.DateTimeFormat(locale.code, { month: 'short', day: 'numeric', year: 'numeric' }).format(date)} today={fixedToday} clearLabel="Clear" cancelLabel="Cancel" applyLabel="Apply" /> };
export const PresetBounds: Story = { name: "预设与上下界", render: () => <PickerExample value={{ from: new Date(2026, 8, 12), to: new Date(2026, 8, 15) }} onValueChange={() => {}} minDate={new Date(2026, 8, 10)} maxDate={new Date(2026, 8, 20)} today={fixedToday} /> };
export const CustomPresets: Story = { name: "自定义预设", render: () => <PickerExample value={undefined} onValueChange={() => {}} today={fixedToday} presets={[{ id: 'release-window', label: '发布窗口', range: ({ today }) => ({ from: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2), to: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2) }) }]} /> };
export const WithoutPresets: Story = { name: "隐藏预设", render: () => <PickerExample value={undefined} onValueChange={() => {}} presets={false} today={fixedToday} /> };

type PlaygroundArgs = { from: string; to: string; label: string; disabled: boolean; bounded: boolean; showPresets: boolean; locale: 'zh-CN' | 'en-US'; dateStyle: 'numeric' | 'short' };
function playgroundDate(value: string) { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined; const [year, month, day] = value.split('-').map(Number); const date = new Date(year, month - 1, day); return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : undefined; }
function playgroundDateText(value?: Date) { return value ? [value.getFullYear(), String(value.getMonth() + 1).padStart(2, '0'), String(value.getDate()).padStart(2, '0')].join('-') : ''; }
export const Playground: StoryObj<PlaygroundArgs> = {
 name: "参数调试", args: { from: '2026-09-01', to: '2026-09-07', label: '日期范围', disabled: false, bounded: false, showPresets: true, locale: 'zh-CN', dateStyle: 'numeric' },
 argTypes: { from: recipeControl(textControl, 'value.from，输入 YYYY-MM-DD；无效日期视为空值。'), to: recipeControl(textControl, 'value.to，输入 YYYY-MM-DD；无效日期视为空值。'), label: textControl, disabled: booleanControl, bounded: recipeControl(booleanControl, '提供 2026-09-01 至 2026-09-30 的 minDate/maxDate。'), showPresets: booleanControl, locale: { control: 'inline-radio', options: ['zh-CN', 'en-US'] }, dateStyle: { control: 'inline-radio', options: ['numeric', 'short'] } },
 parameters: { controls: { include: ['from', 'to', 'disabled', 'bounded', 'showPresets', 'locale', 'dateStyle', 'label'] } },
 render: function PlaygroundRender(args) { const [, updateArgs] = useArgs(); const from = playgroundDate(args.from); const to = playgroundDate(args.to); const activeLocale = args.locale === 'en-US' ? enUS : zhCN; return <PickerExample value={from ? { from, to } : undefined} onValueChange={value => updateArgs({ from: playgroundDateText(value?.from), to: playgroundDateText(value?.to) })} disabled={args.disabled} label={args.label} minDate={args.bounded ? new Date(2026, 8, 1) : undefined} maxDate={args.bounded ? new Date(2026, 8, 30) : undefined} presets={args.showPresets ? undefined : false} locale={activeLocale} today={fixedToday} formatDate={(date, locale) => new Intl.DateTimeFormat(locale.code, { year: 'numeric', month: args.dateStyle === 'short' ? 'short' : '2-digit', day: '2-digit' }).format(date)} />; },
};
