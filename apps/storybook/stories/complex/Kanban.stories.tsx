import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, Button, Inline } from '@ringkits/ui/basic';
import { Kanban } from '../../../../packages/ui/src/complex/kanban.js';
import { KanbanDemo } from '../../../../packages/ui/src/complex/kanban-demo.js';
const meta = {
  id: '复杂-kanban-看板',
  title: '复杂/Kanban 看板',
  component: KanbanDemo,
} satisfies Meta<typeof KanbanDemo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  name: '参数调试',
  args: { readOnly: false, loading: false, empty: false, failSave: false },
  argTypes: {
    readOnly: { control: 'boolean' },
    loading: { control: 'boolean' },
    empty: { control: 'boolean' },
    failSave: { control: 'boolean' },
  },
  parameters: { controls: { include: ['readOnly', 'loading', 'empty', 'failSave'] } },
};
export const ReadOnly: Story = { name: '状态 · 只读', args: { readOnly: true } };
export const Loading: Story = { name: '状态 · 加载中', args: { loading: true } };
export const Empty: Story = { name: '状态 · 空内容', args: { empty: true } };
export const SaveFailure: Story = { name: '状态 · 保存失败', args: { failSave: true } };

export const AtCapacity: Story = {
  name: '列容量与禁止移动',
  render: () => <Kanban
    label="发布任务"
    cards={[{ id: 'audit', title: '检查发布配置' }, { id: 'ship', title: '发布组件包' }]}
    columns={[{ id: 'todo', title: '待开始', cardIds: ['audit'] }, { id: 'doing', title: '发布中', cardIds: ['ship'], wipLimit: 1 }]}
    onMove={() => undefined}
  />,
};

export const CardContent: Story = {
  name: '组合 · 卡片内容',
  render: () => (
    <Kanban
      label="迭代任务"
      cards={[{ id: 'task-1', title: '筛选条件持久化' }]}
      columns={[{ id: 'todo', title: '待开始', cardIds: ['task-1'] }]}
      renderCard={() => (
        <Inline className="justify-between">
          <Badge variant="outline">高优先级</Badge>
          <Button variant="outline" size="xs">
            查看任务
          </Button>
        </Inline>
      )}
    />
  ),
};
