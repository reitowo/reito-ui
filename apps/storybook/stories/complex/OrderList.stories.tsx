import { useState, type ComponentProps } from 'react';
import { useArgs } from 'storybook/preview-api';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { OrderList } from '../../../../packages/ui/src/complex/order-list.js';
import { OrderListDemo, orderListItems } from '../../../../packages/ui/src/complex/catalog.js';
import { booleanControl, textControl } from '../feature-controls.js';

const meta = { id: "复杂-orderlist-排序列表", title: "复杂/OrderList 排序列表", component: OrderList, tags: ['autodocs'], args: { items: orderListItems }, parameters: { docs: { description: { component: '稳定 ID 顺序支持选择后移动、Alt+方向键和原生拖放。禁用项保持位置并阻断跨越。' } } } } satisfies Meta<typeof OrderList>;
export default meta;
type Story = StoryObj<typeof meta>;
type Args = Pick<ComponentProps<typeof OrderList>, 'order' | 'selected' | 'label' | 'multiple' | 'draggable' | 'disabled' | 'readOnly'>;

export const Playground: StoryObj<Args> = {
  name: "参数调试",
  args: { order: orderListItems.map(item => item.id), selected: ['plan'], label: '任务顺序', multiple: true, draggable: true, disabled: false, readOnly: false },
  argTypes: { order: { control: 'object' }, selected: { control: { type: 'check' }, options: orderListItems.filter(item => !item.disabled).map(item => item.id) }, label: textControl, multiple: booleanControl, draggable: booleanControl, disabled: booleanControl, readOnly: booleanControl },
  parameters: { controls: { include: ['order', 'selected', 'label', 'multiple', 'draggable', 'disabled', 'readOnly'] } },
  render: function Render(args) { const [, update] = useArgs<Args>(); return <OrderList items={orderListItems} {...args} onOrderChange={next => update({ order: next })} onSelectedChange={next => update({ selected: next })} />; },
};
export const Overview: Story = { name: "总览对比", render: () => <OrderListDemo /> };
export const Controlled: Story = { name: "受控顺序", render: function Render() { const [order, setOrder] = useState(orderListItems.map(item => item.id)); return <div className="grid gap-[var(--rui-content-gap-sm)]"><OrderList items={orderListItems} order={order} onOrderChange={setOrder} defaultSelected={['execute']} /><output className="text-xs text-muted-foreground">{order.join(' > ')}</output></div>; } };
export const Batch: Story = { name: "批量移动", render: () => <OrderList items={orderListItems} defaultSelected={['context', 'plan']} /> };
export const Keyboard: Story = { name: "键盘移动", render: () => <OrderList items={orderListItems} defaultSelected={['execute']} /> };
export const LockedBarrier: Story = { name: "禁用项边界", render: () => <OrderList items={orderListItems} defaultSelected={['execute']} /> };
export const SingleSelection: Story = { name: "单选", render: () => <OrderList items={orderListItems} multiple={false} /> };
export const NoDrag: Story = { name: "仅按钮与键盘", render: () => <OrderList items={orderListItems} draggable={false} /> };
export const ReadOnly: Story = { name: "状态 · 只读", render: () => <OrderList items={orderListItems} defaultSelected={['plan']} readOnly /> };
export const Disabled: Story = { name: "状态 · 禁用", render: () => <OrderList items={orderListItems} defaultSelected={['plan']} disabled /> };
export const Empty: Story = { name: "空列表", render: () => <OrderList items={[]} /> };
export const Narrow: Story = { name: "窄容器", render: () => <div className="max-w-xs"><OrderList items={orderListItems} defaultSelected={['plan']} /></div> };
export const Filtered: Story = {
  name: '筛选、批量拖放与自定义行',
  args: {
    label: '发布顺序',
    filter: true,
    items: [
      { id: 'build', label: '构建', searchText: '构建 服务' },
      { id: 'review', label: '审阅说明', searchText: '审阅说明' },
      { id: 'test', label: '测试', searchText: '测试 服务' },
      { id: 'deploy', label: '发布', searchText: '发布 服务' },
    ],
    renderItem: (item) => <span className="truncate font-medium">{item.label}</span>,
  },
};
export const LongContent: Story = { name: "长内容", render: () => <OrderList items={[...orderListItems, { id: 'long', label: '这是一个非常长的任务名称，用于确认排序列表不会产生页面级横向溢出', description: '说明保持截断，完整业务文本仍由宿主数据持有。' }]} /> };
