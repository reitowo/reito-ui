import { useArgs } from 'storybook/preview-api';
import * as P from '@ringkits/ui/basic';
import { useEffect, useState, type ComponentProps } from 'react';
import { FilePenLine, FileText, FolderOpen, ListTodo, Play, Plus, Search, Settings, Terminal } from 'lucide-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { CommandDemo } from '../../../../packages/ui/src/basic/catalog.js';
import { booleanControl, choiceControl, recipeControl, textControl } from '../feature-controls.js';

const meta = {
  id: '基础-command',
  title: '基础/Command 命令面板',
  component: CommandDemo,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '可过滤命令列表（Command）、分组搜索（CommandSearch）与全局应用搜索对话框（ApplicationSearch）；交互只更新本地示例状态。',
      },
    },
  },
} satisfies Meta<typeof CommandDemo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: '交互演示',
  render: () => <CommandDemo />,
};

function CommandListExample({
  empty = false,
  disabled = false,
}: {
  empty?: boolean;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState(empty ? '不存在的命令' : '');
  const commands = [{ id: 'create', label: '新建任务' }];
  const matches = commands.filter((command) => command.label.includes(query.trim()));
  return (
    <P.Command label="搜索命令" className="max-w-md" shouldFilter={false}>
      <P.CommandInput
        aria-label="搜索命令"
        placeholder="搜索命令…"
        value={query}
        onValueChange={setQuery}
      />
      {matches.length === 0 && (
        <div role="status">
          <P.CommandEmpty>没有匹配的命令。</P.CommandEmpty>
        </div>
      )}
      <P.CommandList hidden={matches.length === 0}>
        {matches.length > 0 && (
          <P.CommandGroup heading="工作区">
            {matches.map((command) => (
              <P.CommandItem key={command.id} value={command.label} disabled={disabled}>
                <Plus />
                {command.label}
                <P.CommandShortcut>⌘ N</P.CommandShortcut>
              </P.CommandItem>
            ))}
          </P.CommandGroup>
        )}
      </P.CommandList>
    </P.Command>
  );
}

export const Default: Story = {
  name: '内容 · 命令与快捷键',
  render: () => <CommandListExample />,
};
export const Disabled: Story = {
  name: '状态 · 禁用命令',
  render: () => <CommandListExample disabled />,
};
export const Empty: Story = {
  name: '状态 · 无匹配命令',
  render: () => <CommandListExample empty />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('combobox', { name: '搜索命令' });
    await expect(canvas.getByRole('status')).toHaveTextContent('没有匹配的命令');
    await expect(canvas.queryByRole('listbox')).not.toBeInTheDocument();
    await userEvent.clear(input);
    await waitFor(() =>
      expect(canvas.getByRole('option', { name: /新建任务/ })).toBeVisible(),
    );
    await userEvent.type(input, '不存在的命令');
    await waitFor(() =>
      expect(canvas.getByRole('status')).toHaveTextContent('没有匹配的命令'),
    );
    await expect(canvas.queryByRole('listbox')).not.toBeInTheDocument();
  },
};

const demoCommands: P.CommandGroupDefinition[] = [
  {
    id: 'workspace',
    label: '工作区',
    commands: [
      {
        id: 'open-project',
        label: '打开项目',
        description: '选择本地示例项目',
        keywords: ['open', 'project'],
        icon: <FolderOpen aria-hidden="true" />,
        shortcut: '⌘ O',
        actionLabel: '打开',
      },
      {
        id: 'rename-draft',
        label: '重命名草稿',
        description: '编辑当前示例文档标题',
        keywords: ['rename', 'edit'],
        icon: <FilePenLine aria-hidden="true" />,
      },
      {
        id: 'search-files',
        label: '搜索文件',
        description: '查找工作区中的文件',
        keywords: ['search', 'find'],
        icon: <Search aria-hidden="true" />,
        shortcut: '⌘ P',
        actionLabel: '搜索',
      },
    ],
  },
  {
    id: 'tools',
    label: '工具',
    commands: [
      {
        id: 'settings',
        label: '偏好设置',
        keywords: ['settings'],
        icon: <Settings aria-hidden="true" />,
      },
      {
        id: 'terminal',
        label: '打开终端',
        description: '此演示中不可用',
        disabled: true,
        icon: <Terminal aria-hidden="true" />,
      },
    ],
  },
];

const applicationGroups: P.CommandGroupDefinition[] = [
  {
    id: 'files',
    label: '文件',
    commands: [
      {
        id: 'file-workspace',
        label: 'Workspace.stories.tsx',
        description: 'apps/storybook/stories/complex',
        keywords: ['workspace', 'story'],
        icon: <FileText />,
        actionLabel: '打开',
      },
      {
        id: 'file-guide',
        label: 'design-language.md',
        description: 'docs',
        keywords: ['design', 'tokens'],
        icon: <FileText />,
        actionLabel: '打开',
      },
    ],
  },
  {
    id: 'tasks',
    label: '任务',
    commands: [
      {
        id: 'task-shell',
        label: '统一应用搜索',
        description: 'SHELL-SEARCH-01 · 当前任务',
        keywords: ['search', 'shell'],
        icon: <ListTodo />,
        actionLabel: '查看',
      },
    ],
  },
  {
    id: 'actions',
    label: '操作',
    commands: [
      {
        id: 'action-check',
        label: '运行组件检查',
        description: '调用宿主提供的本地动作',
        keywords: ['check', 'test'],
        icon: <Play />,
        actionLabel: '运行',
      },
      { id: 'action-settings', label: '打开偏好设置', icon: <Settings />, actionLabel: '打开' },
    ],
  },
];

function ApplicationSearchExample({
  initialOpen = true,
  failAction = false,
}: {
  initialOpen?: boolean;
  failAction?: boolean;
}) {
  const [open, setOpen] = useState(initialOpen);
  const [receipt, setReceipt] = useState('尚未选择');
  return (
    <div className="grid gap-[var(--rui-content-gap)]">
      <P.Button type="button" variant="outline" className="w-fit" onClick={() => setOpen(true)}>
        搜索文件、任务与操作 <span className="ml-2 text-xs text-muted-foreground">Ctrl K</span>
      </P.Button>
      <P.ApplicationSearch
        open={open}
        onOpenChange={setOpen}
        groups={applicationGroups}
        context="ring-ui / Workspace.stories.tsx"
        contextLabel="当前工作"
        label="搜索应用"
        placeholder="搜索文件、任务或操作…"
        onSelect={async (command) => {
          await new Promise((resolve) => setTimeout(resolve, 120));
          if (failAction) throw new Error('local demo');
          setReceipt(`已选择：${command.label}`);
        }}
      />
      <p role="status" className="text-xs text-muted-foreground">
        {receipt}（本地演示）
      </p>
    </div>
  );
}

export const SearchDefault: Story = {
  name: '搜索列表 · 默认',
  render: () => <P.CommandSearch groups={demoCommands} onSelect={() => {}} />,
};
export const SearchErrorRetry: Story = {
  name: '搜索列表 · 失败重试',
  render: () => (
    <P.CommandSearch
      groups={[]}
      onSelect={() => {}}
      error="本地索引暂时不可用"
      onRetry={() => {}}
      context="设计系统 / components"
    />
  ),
};
export const ApplicationDialog: Story = {
  name: '应用级搜索 Dialog',
  render: () => <ApplicationSearchExample />,
};
export const ShortcutAndFocus: Story = {
  name: '快捷键打开与焦点归还',
  render: () => <ApplicationSearchExample initialOpen={false} />,
};
export const ActionFailure: Story = {
  name: '异步动作失败恢复',
  render: () => <ApplicationSearchExample failAction />,
};

function AsyncSourcesExample() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [groups, setGroups] = useState<P.CommandGroupDefinition[]>([]);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setError('');
    if (!query.trim()) {
      setLoading(false);
      setGroups([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
      if (query === '失败' && attempt === 0) {
        setError('本地索引暂时不可用');
        setGroups([]);
        return;
      }
      setGroups(
        query === '失败'
          ? [
              {
                id: 'recovered',
                label: '恢复结果',
                commands: [
                  {
                    id: 'recovered-result',
                    label: '失败恢复结果',
                    description: '同一查询重试成功',
                    actionLabel: '打开',
                  },
                ],
              },
            ]
          : applicationGroups,
      );
    }, 180);
    return () => clearTimeout(timer);
  }, [attempt, query]);
  return (
    <P.CommandSearch
      groups={groups}
      query={query}
      onQueryChange={setQuery}
      onSelect={() => {}}
      loading={loading}
      error={error}
      onRetry={() => setAttempt((value) => value + 1)}
      context="当前工作区"
      label="异步搜索应用资源"
      placeholder="输入 Workspace；输入“失败”查看恢复"
    />
  );
}

export const AsyncSources: Story = {
  name: '宿主异步搜索源',
  render: () => <AsyncSourcesExample />,
};

type ApplicationPlaygroundArgs = Pick<
  ComponentProps<typeof P.CommandSearch>,
  'query' | 'loading' | 'label' | 'placeholder' | 'emptyMessage' | 'error' | 'disabled'
> & {
  modal: boolean;
  open: boolean;
  shortcut: string;
  context: string;
  actionBehavior: 'success' | 'error';
  empty: boolean;
  selectedCommand: string;
};
export const ApplicationPlayground: StoryObj<ApplicationPlaygroundArgs> = {
  name: '应用搜索参数调试',
  args: {
    modal: true,
    open: true,
    shortcut: 'mod+k',
    context: 'ring-ui / 当前工作区',
    query: '',
    loading: false,
    error: '',
    disabled: false,
    label: '搜索应用',
    placeholder: '搜索文件、任务或操作…',
    emptyMessage: '没有找到匹配的结果',
    actionBehavior: 'success',
    empty: false,
    selectedCommand: '',
  },
  argTypes: {
    modal: booleanControl,
    open: booleanControl,
    shortcut: textControl,
    context: textControl,
    query: textControl,
    loading: booleanControl,
    error: textControl,
    disabled: booleanControl,
    label: textControl,
    placeholder: textControl,
    emptyMessage: textControl,
    actionBehavior: choiceControl(['success', 'error']),
    empty: recipeControl(booleanControl, '传入空 groups。'),
    selectedCommand: recipeControl(textControl, '宿主收到 onSelect 后显示所选结果。'),
  },
  parameters: {
    controls: {
      include: [
        'modal',
        'open',
        'shortcut',
        'context',
        'query',
        'loading',
        'error',
        'disabled',
        'label',
        'placeholder',
        'emptyMessage',
        'actionBehavior',
        'empty',
        'selectedCommand',
      ],
    },
  },
  render: function ApplicationPlaygroundRender(args) {
    const [, updateArgs] = useArgs<ApplicationPlaygroundArgs>();
    const searchProps = {
      groups: args.empty ? [] : applicationGroups,
      query: args.query,
      onQueryChange: (query: string) => updateArgs({ query }),
      loading: args.loading,
      error: args.error,
      disabled: args.disabled,
      context: args.context,
      label: args.label,
      placeholder: args.placeholder,
      emptyMessage: args.emptyMessage,
      onRetry: () => updateArgs({ error: '' }),
      onSelect: async (command: P.CommandGroupDefinition['commands'][number]) => {
        await new Promise((resolve) => setTimeout(resolve, 100));
        if (args.actionBehavior === 'error') throw new Error('local demo');
        updateArgs({ selectedCommand: command.label });
      },
    };
    return (
      <div className="grid gap-[var(--rui-content-gap)]">
        {args.modal ? (
          <>
            <P.Button
              type="button"
              variant="outline"
              className="w-fit"
              onClick={() => updateArgs({ open: true })}
            >
              打开应用搜索
            </P.Button>
            <P.ApplicationSearch
              {...searchProps}
              open={args.open}
              onOpenChange={(open) => updateArgs({ open })}
              shortcut={args.shortcut || false}
            />
          </>
        ) : (
          <P.CommandSearch {...searchProps} />
        )}
        <p role="status" className="text-sm text-muted-foreground">
          {args.selectedCommand
            ? '本地已选择：' + args.selectedCommand
            : '本地搜索示例，不执行外部操作。'}
        </p>
      </div>
    );
  },
};

type PlaygroundArgs = {
  query: string;
  placeholder: string;
  disabled: boolean;
  showShortcut: boolean;
  itemLabel: string;
};
export const Playground: StoryObj<PlaygroundArgs> = {
  name: '参数调试',
  args: {
    query: '',
    placeholder: '搜索命令…',
    disabled: false,
    showShortcut: true,
    itemLabel: '新建任务',
  },
  argTypes: {
    query: { control: 'text', description: 'CommandInput.value', table: { category: '子组件 props' } },
    placeholder: {
      control: 'text',
      description: 'CommandInput.placeholder',
      table: { category: '子组件 props' },
    },
    disabled: {
      control: 'boolean',
      description: 'CommandItem.disabled',
      table: { category: '子组件 props' },
    },
    showShortcut: { control: 'boolean', table: { category: '组合示例' } },
    itemLabel: { control: 'text', description: 'CommandItem.children', table: { category: '组合示例' } },
  },
  parameters: {
    controls: { include: ['query', 'placeholder', 'disabled', 'showShortcut', 'itemLabel'] },
  },
  render: function PlaygroundRender(args) {
    const [, updateArgs] = useArgs<PlaygroundArgs>();
    const visible = args.itemLabel.includes(args.query.trim());
    return (
      <P.Command label="搜索命令" className="max-w-md" shouldFilter={false}>
        <P.CommandInput
          aria-label="搜索命令"
          placeholder={args.placeholder}
          value={args.query}
          onValueChange={(query) => updateArgs({ query })}
        />
        {!visible && (
          <div role="status">
            <P.CommandEmpty>没有匹配的命令。</P.CommandEmpty>
          </div>
        )}
        <P.CommandList hidden={!visible}>
          {visible && (
            <P.CommandGroup heading="工作区">
              <P.CommandItem value={args.itemLabel} disabled={args.disabled}>
                <Plus />
                {args.itemLabel}
                {args.showShortcut && <P.CommandShortcut>⌘ N</P.CommandShortcut>}
              </P.CommandItem>
            </P.CommandGroup>
          )}
        </P.CommandList>
      </P.Command>
    );
  },
};
