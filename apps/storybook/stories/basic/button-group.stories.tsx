import * as P from '@ringkits/ui/basic';
import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { ChevronDown, Download, GitBranch, Save, Trash2 } from 'lucide-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ButtonGroupDemo } from '../../../../packages/ui/src/basic/catalog.js';
import { booleanControl, textControl } from '../feature-controls.js';

const defaultSplitItems: P.ButtonGroupAction[] = [
  { id: 'save-copy', label: '保存副本', icon: <Download aria-hidden="true" />, shortcut: 'Ctrl+Shift+S' },
  {
    id: 'branch',
    label: '保存并创建分支',
    textValue: 'branch',
    icon: <GitBranch aria-hidden="true" />,
    shortcut: 'Ctrl+Alt+S',
  },
  { id: 'remote', label: '发布到远端', disabled: true },
];

const meta = {
  id: '基础-button-group',
  title: '基础/ButtonGroup 按钮组',
  component: P.ButtonGroup,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '相邻操作、分隔、共享边缘与拆分按钮（SplitButton）；交互只更新本地示例状态。',
      },
    },
  },
} satisfies Meta<typeof P.ButtonGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: '交互演示',
  render: () => <ButtonGroupDemo />,
};

export const Default: Story = {
  name: '方向 · 横向',
  render: () => (
    <P.ButtonGroup aria-label="文件操作">
      <P.Button variant="outline">复制</P.Button>
      <P.Button variant="outline">移动</P.Button>
    </P.ButtonGroup>
  ),
};

export const Vertical: Story = {
  name: '方向 · 纵向',
  render: () => (
    <P.ButtonGroup orientation="vertical" aria-label="文件操作">
      <P.Button variant="outline">复制</P.Button>
      <P.Button variant="outline">移动</P.Button>
    </P.ButtonGroup>
  ),
};

export const WithText: Story = {
  name: '组合 · 状态文字',
  render: () => (
    <P.ButtonGroup aria-label="分页">
      <P.Button variant="outline" disabled>
        上一页
      </P.Button>
      <P.ButtonGroupText>1 / 5</P.ButtonGroupText>
      <P.Button variant="outline">下一页</P.Button>
    </P.ButtonGroup>
  ),
};

export const WithSeparator: Story = {
  name: '组合 · 分隔操作',
  render: () => (
    <P.ButtonGroup aria-label="保存操作">
      <P.Button variant="secondary">保存</P.Button>
      <P.ButtonGroupSeparator />
      <P.Button variant="secondary" size="icon" aria-label="更多保存操作">
        <ChevronDown />
      </P.Button>
    </P.ButtonGroup>
  ),
};

function SplitButtonDefaultExample() {
  const [message, setMessage] = useState('');
  return (
    <div className="grid gap-[var(--rui-content-gap-sm)]">
      <P.ButtonGroup mode="split"
        label="保存"
        groupLabel="保存操作"
        variant="outline"
        menuLabel="更多保存操作"
        actionShortcut="Ctrl+S"
        items={defaultSplitItems}
        onAction={() => setMessage('已运行主操作：保存（本地示例）')}
        onItemSelect={(item) => setMessage(`已选择：${String(item.label)}（本地示例）`)}
      />
      <p role="status" className="text-xs text-muted-foreground">
        {message}
      </p>
    </div>
  );
}

export const SplitButtonDefault: Story = {
  name: '拆分按钮 · 默认',
  render: () => <SplitButtonDefaultExample />,
};

export const SplitButtonMenuWithShortcuts: Story = {
  name: '拆分按钮 · 图标与快捷键',
  render: () => (
    <P.ButtonGroup mode="split"
      label={
        <>
          <Save aria-hidden="true" />
          保存
        </>
      }
      items={defaultSplitItems}
      onAction={() => undefined}
      actionLabel="保存当前草稿"
      menuLabel="更多保存操作"
      actionShortcut="Ctrl+S"
      defaultOpen
    />
  ),
};

export const SplitButtonIndependentDisabled: Story = {
  name: '拆分按钮 · 独立禁用',
  render: () => (
    <div className="flex flex-wrap gap-[var(--rui-content-gap)]">
      <P.ButtonGroup mode="split"
        label="仅菜单可用"
        items={defaultSplitItems}
        actionDisabled
        onAction={() => undefined}
        menuLabel="仅菜单可用的相关操作"
      />
      <P.ButtonGroup mode="split"
        label="仅主操作可用"
        items={defaultSplitItems}
        menuDisabled
        onAction={() => undefined}
        menuLabel="已禁用的相关操作"
      />
      <P.ButtonGroup mode="split"
        label="整组禁用"
        items={defaultSplitItems}
        disabled
        onAction={() => undefined}
        menuLabel="整组已禁用"
      />
    </div>
  ),
};

export const SplitButtonMainLoading: Story = {
  name: '拆分按钮 · 主操作忙碌',
  render: () => (
    <P.ButtonGroup mode="split"
      label="正在保存"
      items={defaultSplitItems}
      loading
      onAction={() => undefined}
      menuLabel="保存期间仍可用的相关操作"
    />
  ),
};

export const SplitButtonMenuLoading: Story = {
  name: '拆分按钮 · 菜单加载中',
  render: () => (
    <P.ButtonGroup mode="split"
      label="保存"
      items={[]}
      menuLoading
      defaultOpen
      onAction={() => undefined}
      menuLabel="查看正在加载的操作"
    />
  ),
};

export const ButtonGroupActionLoading: Story = {
  name: '拆分按钮 · 菜单项忙碌',
  render: () => (
    <P.ButtonGroup mode="split"
      label="保存"
      items={[{ ...defaultSplitItems[0]!, loading: true }, defaultSplitItems[1]!]}
      defaultOpen
      onAction={() => undefined}
      menuLabel="更多保存操作"
    />
  ),
};

export const SplitButtonEmpty: Story = {
  name: '拆分按钮 · 空菜单',
  render: () => (
    <P.ButtonGroup mode="split"
      label="保存"
      items={[]}
      defaultOpen
      emptyLabel="当前没有其他保存方式"
      onAction={() => undefined}
      menuLabel="更多保存操作"
    />
  ),
};

function SplitButtonKeyboardExample() {
  const [status, setStatus] = useState('等待键盘操作');
  return (
    <div className="grid gap-[var(--rui-content-gap-sm)]">
      <P.ButtonGroup mode="split"
        label="保存"
        items={defaultSplitItems.slice(0, 2)}
        onAction={() => setStatus('主操作已执行')}
        onItemSelect={(item) => setStatus(`菜单操作已执行：${String(item.label)}`)}
        menuLabel="更多保存操作"
      />
      <p role="status" className="text-xs text-muted-foreground">
        {status}
      </p>
    </div>
  );
}

export const SplitButtonKeyboardNavigation: Story = {
  name: '拆分按钮 · 键盘与焦点恢复',
  render: () => <SplitButtonKeyboardExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const documentBody = within(canvasElement.ownerDocument.body);
    const main = canvas.getByRole('button', { name: '保存' });
    const trigger = canvas.getByRole('button', { name: '更多保存操作' });
    main.focus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('主操作已执行');
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    const firstItem = await documentBody.findByRole('menuitem', { name: /保存副本/ });
    await expect(firstItem).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

type SplitPlaygroundArgs = {
  label: string;
  variant: NonNullable<Extract<P.ButtonGroupProps, { mode: 'split' }>['variant']>;
  size: NonNullable<Extract<P.ButtonGroupProps, { mode: 'split' }>['size']>;
  open: boolean;
  disabled: boolean;
  actionDisabled: boolean;
  menuDisabled: boolean;
  loading: boolean;
  menuLoading: boolean;
  itemState: 'default' | 'loading' | 'disabled' | 'destructive' | 'empty';
  actionLabel: string;
  menuLabel: string;
  actionShortcut: string;
  menuShortcut: string;
  status: string;
};

function playgroundSplitItems(state: SplitPlaygroundArgs['itemState']): P.ButtonGroupAction[] {
  if (state === 'empty') return [];
  return [
    {
      id: 'copy',
      label: '保存副本',
      icon: <Download aria-hidden="true" />,
      shortcut: 'Ctrl+Shift+S',
      loading: state === 'loading',
    },
    {
      id: 'branch',
      label: '保存并创建分支',
      icon: <GitBranch aria-hidden="true" />,
      disabled: state === 'disabled',
    },
    {
      id: 'remove',
      label: '删除草稿',
      icon: <Trash2 aria-hidden="true" />,
      variant: state === 'destructive' ? 'destructive' : 'default',
    },
  ];
}

export const SplitButtonPlayground: StoryObj<SplitPlaygroundArgs> = {
  name: '拆分按钮参数调试',
  args: {
    label: '保存',
    variant: 'default',
    size: 'default',
    open: false,
    disabled: false,
    actionDisabled: false,
    menuDisabled: false,
    loading: false,
    menuLoading: false,
    itemState: 'default',
    actionLabel: '保存当前草稿',
    menuLabel: '更多保存操作',
    actionShortcut: 'Ctrl+S',
    menuShortcut: 'Alt+ArrowDown',
    status: '尚未执行操作',
  },
  argTypes: {
    label: textControl,
    variant: { control: 'select', options: ['default', 'secondary', 'outline', 'ghost', 'destructive'] },
    size: { control: 'select', options: ['xs', 'sm', 'default', 'lg'] },
    open: booleanControl,
    disabled: booleanControl,
    actionDisabled: booleanControl,
    menuDisabled: booleanControl,
    loading: booleanControl,
    menuLoading: booleanControl,
    itemState: {
      control: 'select',
      options: ['default', 'loading', 'disabled', 'destructive', 'empty'],
      table: { category: '组合示例' },
    },
    actionLabel: textControl,
    menuLabel: textControl,
    actionShortcut: textControl,
    menuShortcut: textControl,
    status: { control: false },
  },
  parameters: {
    controls: {
      include: [
        'label',
        'variant',
        'size',
        'open',
        'disabled',
        'actionDisabled',
        'menuDisabled',
        'loading',
        'menuLoading',
        'itemState',
        'actionLabel',
        'menuLabel',
        'actionShortcut',
        'menuShortcut',
      ],
    },
  },
  render: function PlaygroundRender(args) {
    const [, updateArgs] = useArgs<SplitPlaygroundArgs>();
    return (
      <div className="grid gap-[var(--rui-content-gap-sm)]">
        <P.ButtonGroup mode="split"
          {...args}
          groupLabel="保存操作"
          items={playgroundSplitItems(args.itemState)}
          onOpenChange={(open) => updateArgs({ open })}
          onAction={() => updateArgs({ status: '已执行主操作：保存' })}
          onItemSelect={(item) =>
            updateArgs({ status: `已选择菜单操作：${String(item.label)}` })
          }
        />
        <p role="status" className="text-xs text-muted-foreground">
          {args.status}
        </p>
      </div>
    );
  },
};

type PlaygroundArgs = {
  orientation: 'horizontal' | 'vertical';
  buttonVariant: 'default' | 'secondary' | 'outline' | 'ghost';
  buttonSize: 'xs' | 'sm' | 'default' | 'lg';
  disabled: boolean;
};
export const Playground: StoryObj<PlaygroundArgs> = {
  name: '参数调试',
  args: {
    orientation: 'horizontal',
    buttonVariant: 'outline',
    buttonSize: 'default',
    disabled: false,
  },
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    buttonVariant: {
      control: 'select',
      options: ['default', 'secondary', 'outline', 'ghost'],
      description: '内部 Button.variant',
      table: { category: '组合示例' },
    },
    buttonSize: {
      control: 'select',
      options: ['xs', 'sm', 'default', 'lg'],
      description: '内部 Button.size',
      table: { category: '组合示例' },
    },
    disabled: {
      control: 'boolean',
      description: '内部 Button.disabled',
      table: { category: '组合示例' },
    },
  },
  parameters: { controls: { include: ['orientation', 'buttonVariant', 'buttonSize', 'disabled'] } },
  render: (args) => (
    <P.ButtonGroup orientation={args.orientation} aria-label="文件操作">
      <P.Button variant={args.buttonVariant} size={args.buttonSize} disabled={args.disabled}>
        复制
      </P.Button>
      <P.Button variant={args.buttonVariant} size={args.buttonSize} disabled={args.disabled}>
        移动
      </P.Button>
    </P.ButtonGroup>
  ),
};
