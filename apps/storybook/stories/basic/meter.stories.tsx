import { Meter, ProgressGroup, type MeterSegment } from '../../../../packages/ui/src/basic.js';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { MeterDemo } from '../../../../packages/ui/src/basic/catalog.js';

const storageItems: MeterSegment[] = [
  { id: 'projects', label: '项目文件', value: 42, valueLabel: '42 GB', tone: 'default' },
  { id: 'indexes', label: '本地索引', value: 18, valueLabel: '18 GB', tone: 'accent' },
  { id: 'cache', label: '缓存', value: 12, valueLabel: '12 GB', tone: 'muted' },
];

const meta = {
  id: '基础-meter',
  title: '基础/Meter 计量',
  component: MeterDemo,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '本地 Base UI Meter 组合，支持单值与多段构成测量（role=meter），不是任务执行的 Progress。以标签、数值文字与说明补足颜色含义。',
      },
    },
  },
} satisfies Meta<typeof MeterDemo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: '存储容量',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole('meter', { name: '工作区存储' });
    await expect(meter).toHaveAttribute('aria-valuenow', '68');
    await expect(meter).toHaveAttribute('aria-valuemax', '128');
    await userEvent.click(canvas.getByRole('button', { name: '增加示例值' }));
    await waitFor(() => expect(meter).toHaveAttribute('aria-valuenow', '76'));
    await userEvent.click(canvas.getByRole('button', { name: '归零' }));
    await expect(meter).toHaveAttribute('aria-valuenow', '0');
  },
};
export const Warning: Story = { name: '接近容量上限', args: { state: 'warning' } };
export const Zero: Story = { name: '零值容量', args: { state: 'zero' } };
export const Quality: Story = { name: '数据质量', args: { state: 'quality' } };

export const Danger: Story = {
  name: '危险阈值',
  render: () => (
    <Meter
      label="工作区存储"
      min={0}
      max={128}
      value={126}
      valueLabel="126 / 128 GB"
      tone="danger"
      description="可用容量不足，请整理文件。"
      className="max-w-sm"
    />
  ),
};

export const SegmentedDefault: Story = {
  name: '分段 · 存储构成',
  render: () => (
    <Meter
      label="工作区存储构成"
      items={storageItems}
      max={128}
      valueLabel="72 / 128 GB"
      description="每段数值相加得到总用量。"
      className="max-w-lg"
    />
  ),
};
export const SegmentedLegendFirst: Story = {
  name: '分段 · 图例在前',
  render: () => (
    <Meter
      label="工作区存储构成"
      items={storageItems}
      max={128}
      valueLabel="72 / 128 GB"
      legendPosition="start"
      description="每段数值相加得到总用量。"
      className="max-w-lg"
    />
  ),
};
export const SegmentedWithoutLegend: Story = {
  name: '分段 · 隐藏图例',
  render: () => (
    <Meter
      label="工作区存储构成"
      items={storageItems}
      max={128}
      valueLabel="72 / 128 GB"
      showLegend={false}
      description="适合附近已有可读分类明细的紧凑场景。"
      className="max-w-lg"
    />
  ),
};
export const SegmentedZero: Story = {
  name: '分段 · 零值',
  render: () => (
    <Meter
      label="本月 API 配额"
      items={[{ id: 'used', label: '已使用', value: 0 }]}
      max={1000}
      emptyLabel="本月尚未使用配额"
      formatValue={(value) => `${value} 次`}
      className="max-w-lg"
    />
  ),
};
export const SegmentedOverflow: Story = {
  name: '分段 · 超额',
  render: () => (
    <Meter
      label="团队预算"
      items={[
        { id: 'compute', label: '计算', value: 78, tone: 'default' },
        { id: 'storage', label: '存储', value: 36, tone: 'warning' },
      ]}
      max={100}
      valueLabel="¥114 / ¥100"
      overflowLabel={(value) => `超出预算 ¥${value}`}
      className="max-w-lg"
    />
  ),
};
export const SegmentedLongLabels: Story = {
  name: '分段 · 长标签',
  render: () => (
    <Meter
      label="沪深市场分钟行情与复权因子同步存储构成"
      items={[
        {
          id: 'quotes',
          label: '分钟行情与逐笔成交归档文件',
          value: 48,
          description: '最近 90 个交易日',
          tone: 'default',
        },
        {
          id: 'factors',
          label: '复权因子与证券基础信息索引',
          value: 22,
          description: '每日收盘后更新',
          tone: 'accent',
        },
      ]}
      max={96}
      formatValue={(value) => `${value} GB`}
      className="max-w-lg"
    />
  ),
};
export const SegmentedSanitizedValues: Story = {
  name: '分段 · 异常输入归零',
  render: () => (
    <Meter
      label="可用资源"
      items={[
        { id: 'negative', label: '负数输入', value: -8, tone: 'danger' },
        { id: 'invalid', label: '非数值输入', value: Number.NaN, tone: 'warning' },
        { id: 'valid', label: '有效输入', value: 24, tone: 'success' },
      ]}
      max={100}
      formatValue={(value) => `${value}%`}
      className="max-w-lg"
    />
  ),
};
export const SegmentedProgress: Story = {
  name: '分段 · 任务进度',
  render: () => (
    <ProgressGroup
      label="索引重建进度"
      items={[
        { id: 'scan', label: '扫描文件', value: 35, tone: 'success' },
        { id: 'parse', label: '解析内容', value: 28, tone: 'default' },
        { id: 'write', label: '写入索引', value: 9, tone: 'accent' },
      ]}
      max={100}
      formatValue={(value) => `${value}%`}
      description="已完成 72%，当前正在写入索引。"
      className="max-w-lg"
    />
  ),
};
export const SegmentedIndeterminateProgress: Story = {
  name: '分段 · 未知任务进度',
  render: () => (
    <ProgressGroup
      label="正在发现远程资源"
      items={[]}
      max={100}
      indeterminate
      description="服务端尚未返回可估算的任务总量。"
      className="max-w-lg"
    />
  ),
};

export const Playground: StoryObj<{
  label: string;
  value: number;
  min: number;
  max: number;
  tone: 'default' | 'success' | 'warning' | 'danger';
  description: string;
}> = {
  name: '参数调试',
  args: {
    label: '工作区存储',
    value: 68,
    min: 0,
    max: 128,
    tone: 'default',
    description: '本地容量测量示例。',
  },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'number' },
    min: { control: 'number' },
    max: { control: 'number' },
    tone: { control: 'select', options: ['default', 'success', 'warning', 'danger'] },
    description: { control: 'text' },
  },
  parameters: { controls: { include: ['label', 'value', 'min', 'max', 'tone', 'description'] } },
  render: (args) => <Meter {...args} className="max-w-sm" />,
};
