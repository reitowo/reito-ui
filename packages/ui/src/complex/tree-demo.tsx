import { useState } from 'react';
import { Tree, moveTreeNode, type TreeNode } from './tree.js';

export const demoNodes: TreeNode[] = [
  {
    id: 'src',
    label: 'src',
    children: [
      {
        id: 'components',
        label: 'components',
        children: [
          { id: 'button', label: 'button.tsx' },
          { id: 'input', label: 'input.tsx' },
          { id: 'private', label: 'private.tsx', disabled: true },
        ],
      },
      { id: 'app', label: 'App.tsx' },
    ],
  },
  {
    id: 'docs',
    label: 'docs',
    children: [
      { id: 'guide', label: '使用指南.md' },
      { id: 'tokens', label: 'tokens.md' },
    ],
  },
  { id: 'readme', label: 'README.md', description: '项目入口与本地运行说明' },
];
export function TreeDisclosureDemo() {
  const [selected, setSelected] = useState('button');
  return (
    <div className="space-y-[var(--rui-content-gap)]">
      <Tree
        mode="disclosure"
        nodes={demoNodes}
        defaultExpanded={['src', 'components']}
        value={selected}
        onValueChange={setSelected}
      />
      <p
        role="status"
        className="border-t border-border pt-[var(--rui-content-gap)] text-xs text-muted-foreground"
      >
        当前选择：{selected}
      </p>
    </div>
  );
}

export function TreeDemo() {
  const [selected, setSelected] = useState('button');
  const [expanded, setExpanded] = useState(['src', 'components']);
  return (
    <div className="space-y-[var(--rui-content-gap)]">
      <Tree
        nodes={demoNodes}
        value={selected}
        onValueChange={setSelected}
        expanded={expanded}
        onExpandedChange={setExpanded}
        label="项目树"
      />
      <p
        role="status"
        className="border-t border-border pt-[var(--rui-content-gap)] text-xs text-muted-foreground"
      >
        当前节点：{selected} · 展开 {expanded.length} 项
      </p>
    </div>
  );
}

export const asyncTreeNodes: TreeNode[] = [
  { id: 'workspace', label: 'workspace', loadable: true },
  { id: 'docs', label: 'docs', loadable: true },
];
export function TreeLazyDemo() {
  return (
    <Tree
      nodes={asyncTreeNodes}
      defaultExpanded={['workspace', 'src']}
      label="异步项目树"
      loadChildren={(node, { signal }) =>
        new Promise((resolve, reject) => {
          const timer = window.setTimeout(
            () =>
              resolve(
                node.id === 'workspace'
                  ? [{ id: 'src', label: 'src', children: [{ id: 'app', label: 'App.tsx' }] }]
                  : [],
              ),
            320,
          );
          signal.addEventListener(
            'abort',
            () => {
              window.clearTimeout(timer);
              reject(new DOMException('Aborted', 'AbortError'));
            },
            { once: true },
          );
        })
      }
    />
  );
}
export function TreeReorderDemo() {
  const [nodes, setNodes] = useState<TreeNode[]>(demoNodes);
  const [selected, setSelected] = useState('button');
  return (
    <Tree
      nodes={nodes}
      treeId="catalog-tree"
      defaultExpanded={['src', 'components']}
      value={selected}
      onValueChange={setSelected}
      label="可重排项目树"
      onMove={(intent) => {
        const next = moveTreeNode(nodes, intent);
        if (next) setNodes(next);
      }}
    />
  );
}

export function TreeCheckboxDemo() {
  return (
    <Tree
      nodes={demoNodes}
      selectionMode="checkbox"
      defaultExpanded={['src', 'components']}
      defaultChecked={['button']}
      label="选择项目文件"
    />
  );
}
