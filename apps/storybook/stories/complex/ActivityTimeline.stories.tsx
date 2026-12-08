import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { ActivityTimeline } from '../../../../packages/ui/src/complex/activity-timeline.js';
import { ActivityTimelineDemo } from '../../../../packages/ui/src/complex/catalog.js';

const meta = {
  id: 'complex-activity-timeline',
  title: '复杂/ActivityTimeline 活动时间线',
  component: ActivityTimeline,
  tags: ['autodocs'],
  args: {
    lanes: [{ id: 'build', label: '构建' }, { id: 'test', label: '测试' }],
    events: [
      { id: 'build', label: '编译源码', lane: 'build', start: 0, end: 3800, tone: 'info' },
      { id: 'test', label: '运行测试', lane: 'test', start: 2900, end: 8900, tone: 'success' },
      { id: 'warn', label: '慢用例', lane: 'test', start: 5900, end: 7200, tone: 'warning' },
    ],
  },
} satisfies Meta<typeof ActivityTimeline>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: '并行活动与重叠时段', render: () => <ActivityTimelineDemo /> };
export const Empty: Story = { name: '空时间范围', args: { events: [] } };
export const Bounded: Story = { name: '裁剪到选定时段', args: { range: { start: 3000, end: 6000 } } };
export const Details: Story = {
  name: '自定义活动详情',
  args: { defaultValue: 'warn', renderDetails: (event) => <strong>{event.label}</strong> },
};
export const Keyboard: Story = {
  name: '键盘选择活动',
  render: () => <ActivityTimelineDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole('button', { pressed: true }).focus();
    await userEvent.keyboard('{Home}{Enter}');
    await expect(canvas.getByRole('button', { name: /^读取索引/ })).toHaveAttribute('aria-pressed', 'true');
  },
};
