import type { Meta, StoryObj } from '@storybook/react-vite';
import { VirtualScroller } from '../../../../packages/ui/src/complex/virtual-scroller.js';
import { GridScrollerDemo } from '../../../../packages/ui/src/complex/virtual-scroller-grid-demo.js';
import { VirtualScrollerDemo } from '../../../../packages/ui/src/complex/virtual-scroller-demo.js';
import { MeasuredScrollerDemo } from '../../../../packages/ui/src/complex/virtual-scroller-measured-demo.js';
import { booleanControl, choiceControl } from '../feature-controls.js';
const meta = { id: "复杂-virtualscroller-虚拟滚动", title: "复杂/VirtualScroller 虚拟滚动", component: VirtualScrollerDemo } satisfies Meta<typeof VirtualScrollerDemo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Playground: Story = {
  name: "参数调试", args: { count: 10000, overscan: 4, scenario: 'ready', sparse: false, viewportSize: 'default' },
  argTypes: { count: { control: { type: 'number', min: 0, max: 100000 } }, overscan: { control: { type: 'number', min: 0, max: 20 } }, scenario: choiceControl(['ready', 'loading', 'empty', 'error']), sparse: booleanControl, viewportSize: choiceControl(['small', 'default', 'large']) },
  parameters: { controls: { include: ['count', 'overscan', 'scenario', 'sparse', 'viewportSize'] } },
};
export const Empty: Story = { name: "状态 · 空内容", args: { scenario: 'empty' } };
export const Loading: Story = { name: "状态 · 加载中", args: { scenario: 'loading' } };
export const Error: Story = { name: "状态 · 错误", args: { scenario: 'error' } };
export const Sparse: Story = { name: "数据 · 稀疏", args: { sparse: true } };
export const LocalItems: Story = {
  name: '本地数组',
  render: () => (
    <VirtualScroller
      label="本地目录"
      items={['桌面', '文档', '下载']}
      renderItem={folder => folder}
    />
  ),
};
export const DynamicRows: StoryObj = { name: "动态高度、锚点与焦点", render: () => <MeasuredScrollerDemo /> };

export const Grid: StoryObj<typeof GridScrollerDemo> = { render: args => <GridScrollerDemo {...args} />,
  name: "双向网格",
  args: { rows: 10000, columns: 1000, overscanRows: 2, overscanColumns: 1, rowSize: 0, columnSize: 0, scenario: 'ready', viewportSize: 'default' },
  argTypes: {
    rows: { control: { type: 'number', min: 0, max: 100000 } }, columns: { control: { type: 'number', min: 0, max: 10000 } },
    overscanRows: { control: { type: 'number', min: 0, max: 20 } }, overscanColumns: { control: { type: 'number', min: 0, max: 20 } },
    rowSize: { control: { type: 'number', min: 0, max: 120 }, description: '0 使用密度 token' },
    columnSize: { control: { type: 'number', min: 0, max: 480 }, description: '0 使用密度 token' },
    scenario: choiceControl(['ready', 'loading', 'empty', 'error']), viewportSize: choiceControl(['small', 'default', 'large']),
  },
};
export const GridEmpty: StoryObj<typeof GridScrollerDemo> = { render: args => <GridScrollerDemo {...args} />, name: "网格 · 空内容", args: { scenario: 'empty' } };
export const GridLoading: StoryObj<typeof GridScrollerDemo> = { render: args => <GridScrollerDemo {...args} />, name: "网格 · 加载中", args: { scenario: 'loading' } };
export const GridError: StoryObj<typeof GridScrollerDemo> = { render: args => <GridScrollerDemo {...args} />, name: "网格 · 错误", args: { scenario: 'error' } };
export const CompactData: StoryObj<typeof GridScrollerDemo> = { render: args => <GridScrollerDemo {...args} />, name: "紧凑大数据", args: { rows: 20000, columns: 2000, rowSize: 28, columnSize: 112 } };
