import type { Meta, StoryObj } from '@storybook/react-vite';
import { useCallback, useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { Tree, moveTreeNode, transferTreeNode, type TreeNode, type TreeWidgetProps, type TreeMoveIntent } from '../../../../packages/ui/src/complex/tree.js';
import { TreeDisclosureDemo, demoNodes } from '../../../../packages/ui/src/complex/tree-demo.js';
import { Button } from '../../../../packages/ui/src/primitives/button.js';
import { choiceControl, numberControl, textControl } from '../feature-controls.js';

const meta = { id: "复杂-tree-树", title: "复杂/Tree 树", component: Tree } satisfies Meta<typeof Tree>;
export default meta;
type Story = StoryObj<TreeWidgetProps>;
export const Playground: Story = {
  name: "参数调试",
  args: { nodes: demoNodes, selectionMode: 'single', checked: ['button'], value: 'button', expanded: ['src', 'components'], checkPropagation: 'cascade', rangeSelection: true, bulkSelection: true, label: '项目树', emptyMessage: '没有节点' },
  argTypes: {
    nodes: { control: false }, value: choiceControl(['src', 'components', 'button', 'input', 'private', 'app', 'docs', 'guide', 'tokens', 'readme']),
    selectionMode: choiceControl(['single', 'checkbox']), checked: { control: { type: 'check' }, options: ['src', 'components', 'button', 'input', 'private', 'app', 'docs', 'guide', 'tokens', 'readme'] },
    checkPropagation: choiceControl(['cascade', 'independent']), rangeSelection: { control: 'boolean' }, bulkSelection: { control: 'boolean' },
    expanded: { control: { type: 'check' }, options: ['src', 'components', 'docs'] }, label: textControl, emptyMessage: textControl,
    onValueChange: { control: false }, onExpandedChange: { control: false }, onCheckedChange: { control: false }, defaultValue: { control: false }, defaultExpanded: { control: false }, defaultChecked: { control: false }, className: { control: false },
  },
  render: function Render(args) { const [, update] = useArgs(); return <Tree {...args} onValueChange={next => update({ value: next })} onExpandedChange={next => update({ expanded: next })} onCheckedChange={next => update({ checked: next })} />; },
};
export const Empty: Story = { name: "状态 · 空内容", args: { nodes: [], label: '空项目树' } };
export const Disabled: Story = { name: "状态 · 禁用", args: { nodes: demoNodes, expanded: ['src', 'components'], value: 'button', label: '含禁用节点的项目树' } };
export const Collapsed: Story = { name: "状态 · 已收起", args: { nodes: demoNodes, expanded: [], label: '折叠项目树' } };
export const Narrow: Story = { name: "布局 · 窄屏", args: { nodes: [{ id: 'root', label: '特别长的工作区目录 workspace-components', children: [{ id: 'file', label: 'WorkspaceConfiguration.settings.tsx', description: '完整说明保留在标题中' }] }], expanded: ['root'], label: '窄项目树' }, render: args => <div className="w-52 max-w-full"><Tree {...args} /></div> };
export const FocusRecovery: Story = { name: "折叠后的焦点恢复", args: { nodes: demoNodes }, render: function Render() { const [expanded, setExpanded] = useState(['src', 'components']); return <div className="grid gap-[var(--rui-content-gap)]"><Button variant="outline" onClick={() => setExpanded([])}>折叠 src</Button><Tree nodes={demoNodes} value="input" expanded={expanded} onExpandedChange={setExpanded} label="焦点恢复项目树" /></div>; } };
export const Partial: Story = { name: "部分选中", args: { nodes: demoNodes, selectionMode: 'checkbox', defaultChecked: ['button'], expanded: ['src', 'components'], label: '部分选中的项目树' } };
export const Cascade: Story = { name: "父子级联", args: { nodes: demoNodes, selectionMode: 'checkbox', defaultChecked: ['components'], expanded: ['src', 'components'], label: '级联项目树' } };
export const Independent: Story = { name: "独立复选", args: { nodes: demoNodes, selectionMode: 'checkbox', checkPropagation: 'independent', defaultChecked: ['components'], expanded: ['src', 'components'], label: '独立复选项目树' } };
export const DisabledBarrier: Story = { name: "禁用传播边界", args: { nodes: [{ id: 'root', label: 'workspace', children: [{ id: 'locked', label: 'locked', disabled: true, children: [{ id: 'secret', label: 'secret.txt' }] }, { id: 'public', label: 'public.ts' }] }], selectionMode: 'checkbox', defaultChecked: ['root'], expanded: ['root', 'locked'], label: '含禁用传播边界的项目树' } };

const roots: TreeNode[] = [{ id: 'workspace', label: 'workspace', loadable: true }, { id: 'empty', label: 'empty', loadable: true }];
const wait = (duration: number, signal?: AbortSignal) => new Promise<void>((resolve, reject) => {
  const timer = window.setTimeout(resolve, duration);
  signal?.addEventListener('abort', () => { window.clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')); }, { once: true });
});
const loadDemo = async (node: TreeNode, { signal }: { signal: AbortSignal }) => {
  await wait(280, signal);
  return node.id === 'workspace' ? [{ id: 'src', label: 'src', children: [{ id: 'app', label: 'App.tsx' }, { id: 'tokens', label: 'tokens.json' }] }] : [];
};

export const Lazy: Story = {
  name: "异步加载",
  args: { nodes: roots, expanded: ['workspace', 'src'], refreshKey: 0, label: '异步项目树', loadingLabel: '正在加载', retryLabel: '重试', emptyMessage: '没有子节点', loadChildren: loadDemo },
  argTypes: {
    nodes: { control: false }, loadChildren: { control: false }, expanded: { control: { type: 'check' }, options: ['workspace', 'src', 'empty'] }, refreshKey: numberControl,
    label: textControl, loadingLabel: textControl, retryLabel: textControl, emptyMessage: textControl, loadErrorLabel: { control: false }, onExpandedChange: { control: false },
  },
  render: function Render(args) { const [, update] = useArgs(); return <Tree {...args} onExpandedChange={next => update({ expanded: next })} />; },
};
export const Loading: Story = { name: "状态 · 加载中", args: { nodes: [{ id: 'remote', label: 'remote', loadable: true }], defaultExpanded: ['remote'], label: '加载中的项目树', loadChildren: () => new Promise(() => undefined) } };
export const EmptyBranch: Story = { name: "已加载的空分支", args: { nodes: [{ id: 'empty', label: 'empty', loadable: true }], defaultExpanded: ['empty'], label: '空子节点项目树', loadChildren: async () => { await wait(120); return []; } } };
export const ErrorRetry: Story = { name: "错误与重试", args: { nodes: roots, loadChildren: loadDemo }, render: function Render() {
  const [attempt, setAttempt] = useState(0);
  const loader = useCallback(async (_node: TreeNode, { signal }: { signal: AbortSignal }) => { await wait(160, signal); setAttempt(current => current + 1); if (attempt === 0) throw new Error('目录暂不可用'); return [{ id: 'recovered', label: 'recovered.ts' }]; }, [attempt]);
  return <div className="grid gap-[var(--rui-content-gap-sm)]"><Tree nodes={[roots[0]]} defaultExpanded={['workspace']} label="可重试项目树" loadChildren={loader} /><span role="status" className="text-xs text-muted-foreground">尝试次数：{attempt}</span></div>;
} };
export const RefreshStale: Story = { name: "刷新与过期响应", args: { nodes: roots, loadChildren: loadDemo }, render: function Render() {
  const [revision, setRevision] = useState(1);
  const loader = useCallback(async () => { const requested = revision; await wait(requested === 1 ? 700 : 120); return [{ id: `revision-${requested}`, label: `revision-${requested}.tsx` }]; }, [revision]);
  return <div className="grid gap-[var(--rui-content-gap-sm)]"><Button variant="outline" size="xs" onClick={() => setRevision(2)}>刷新到新版</Button><Tree nodes={[roots[0]]} defaultExpanded={['workspace']} refreshKey={revision} label="可刷新项目树" loadChildren={loader} /></div>;
} };
export const CheckboxAfterLoad: Story = { name: "加载后复选级联", args: { nodes: [{ id: 'workspace', label: 'workspace', loadable: true }], defaultExpanded: ['workspace', 'src'], selectionMode: 'checkbox', defaultChecked: ['workspace'], label: '异步复选项目树', loadChildren: loadDemo } };
export const CollapseCancellation: Story = { name: "折叠取消请求", args: { nodes: roots, loadChildren: loadDemo }, render: function Render() {
  const [expanded, setExpanded] = useState(['workspace']); const [aborted, setAborted] = useState(0);
  const loader = useCallback((_node: TreeNode, { signal }: { signal: AbortSignal }) => new Promise<TreeNode[]>((resolve, reject) => {
    const timer = window.setTimeout(() => resolve([{ id: 'late', label: 'late.ts' }]), 700);
    signal.addEventListener('abort', () => { window.clearTimeout(timer); setAborted(value => value + 1); reject(new DOMException('Aborted', 'AbortError')); }, { once: true });
  }), []);
  return <div className="grid gap-[var(--rui-content-gap-sm)]"><Button variant="outline" size="xs" onClick={() => setExpanded(current => current.length ? [] : ['workspace'])}>{expanded.length ? '折叠' : '重新展开'}</Button><Tree nodes={[roots[0]]} expanded={expanded} onExpandedChange={setExpanded} label="可取消项目树" loadChildren={loader} /><span role="status" className="text-xs text-muted-foreground">已取消：{aborted}</span></div>;
} };

const compactNodes: TreeNode[] = [{ id: 'src', label: 'src', children: [{ id: 'components', label: 'components', children: [{ id: 'button', label: 'button.tsx' }, { id: 'input', label: 'input.tsx' }] }, { id: 'app', label: 'App.tsx' }] }, { id: 'docs', label: 'docs', children: [{ id: 'readme', label: 'README.md' }] }];
export const Reorder: Story = {
  name: "拖放排序", args: { nodes: compactNodes, treeId: 'playground', scope: 'workspace', expanded: ['src', 'components', 'docs'], value: 'button', label: '可重排项目树', onMove: () => undefined },
  argTypes: { nodes: { control: false }, treeId: textControl, scope: textControl, expanded: { control: { type: 'check' }, options: ['src', 'components', 'docs'] }, value: { control: 'select', options: ['src', 'components', 'button', 'input', 'app', 'docs', 'readme'] }, label: textControl, onMove: { control: false }, canDrop: { control: false }, moveAnnouncement: { control: false }, onExpandedChange: { control: false }, onValueChange: { control: false } },
  render: function Render(args) { const [, update] = useArgs(); return <Tree {...args} onValueChange={value => update({ value })} onExpandedChange={expanded => update({ expanded })} onMove={intent => { const nodes = moveTreeNode(args.nodes, intent); if (nodes) update({ nodes, value: intent.sourceId }); }} />; },
};
export const KeyboardMoves: Story = { name: "键盘移动", args: { ...Reorder.args }, render: Reorder.render };
export const InvalidCycle: Story = { name: "禁止环路", args: { ...Reorder.args }, render: Reorder.render };
export const DisabledTarget: Story = { name: "禁用落点", args: { ...Reorder.args, nodes: [{ id: 'src', label: 'src', children: [{ id: 'locked', label: 'locked', disabled: true }, { id: 'file', label: 'file.ts' }] }] }, render: Reorder.render };
export const NarrowReorder: Story = { name: "窄屏重排", args: { ...Reorder.args }, render: function Render(args) { const [nodes, setNodes] = useState(args.nodes); return <div className="w-56 max-w-full"><Tree {...args} nodes={nodes} onMove={intent => { const next = moveTreeNode(nodes, intent); if (next) setNodes(next); }} /></div>; } };
export const CrossTree: Story = { name: "允许的跨树移动", args: { ...Reorder.args }, render: function Render() {
  const [left, setLeft] = useState<TreeNode[]>([{ id: 'inbox', label: 'inbox', children: [{ id: 'draft', label: 'draft.md' }] }]);
  const [right, setRight] = useState<TreeNode[]>([{ id: 'archive', label: 'archive', children: [] }]);
  const move = (intent: TreeMoveIntent) => { const result = transferTreeNode(left, right, intent); if (result) { setLeft(result.source); setRight(result.target); } };
  return <div className="grid grid-cols-2 gap-[var(--rui-content-gap)]"><Tree nodes={left} treeId="left" scope="shared" defaultExpanded={['inbox']} label="来源树" onMove={move} /><Tree nodes={right} treeId="right" scope="shared" defaultExpanded={['archive']} label="目标树" onMove={move} /></div>;
} };

export const Disclosure: Story = { name: '折叠目录', render: () => <TreeDisclosureDemo /> };

export const LoadedOrdering: Story = {
  name: '异步文件的勾选与排序',
  render: function Render() {
    const [nodes, setNodes] = useState(roots);
    return (
      <Tree
        label="远程文件"
        nodes={nodes}
        loadChildren={loadDemo}
        defaultExpanded={['workspace', 'src']}
        selectionMode="checkbox"
        onMove={(intent, resolvedNodes) => {
          const next = moveTreeNode(resolvedNodes, intent);
          if (next) setNodes(next);
        }}
      />
    );
  },
};
