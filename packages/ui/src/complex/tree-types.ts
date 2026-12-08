import type { DragEvent, KeyboardEvent, ReactNode } from 'react';

export interface TreeNode {
  id: string;
  label: string;
  description?: string;
  disabled?: boolean;
  busy?: boolean;
  emptyMessage?: string | null;
  children?: TreeNode[];
  loadable?: boolean;
}
export type TreeSelectionMode = 'single' | 'checkbox';
export type TreeCheckPropagation = 'cascade' | 'independent';
export type TreeDropPosition = 'before' | 'inside' | 'after';
export interface TreeItemInteraction {
  draggable?: boolean;
  dropPosition?: TreeDropPosition;
  onDragStart?: (event: DragEvent<HTMLLIElement>) => void;
  onDragOver?: (event: DragEvent<HTMLLIElement>) => void;
  onDragLeave?: (event: DragEvent<HTMLLIElement>) => void;
  onDrop?: (event: DragEvent<HTMLLIElement>) => void;
  onDragEnd?: (event: DragEvent<HTMLLIElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLLIElement>) => void;
}
export interface TreeWidgetProps {
  mode?: 'tree';
  nodes: TreeNode[];
  value?: string;
  currentId?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  loadChildren?: (node: TreeNode, context: TreeLoadContext) => Promise<TreeNode[]>;
  refreshKey?: string | number;
  loadingLabel?: string;
  retryLabel?: string;
  loadErrorLabel?: (node: TreeNode, error: unknown) => string;
  onResolvedNodesChange?: (nodes: TreeNode[]) => void;
  treeId?: string;
  scope?: string;
  onMove?: (intent: TreeMoveIntent, resolvedNodes: TreeNode[]) => void;
  canDrop?: (intent: TreeMoveIntent) => boolean;
  moveAnnouncement?: (intent: TreeMoveIntent) => string;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  selectionMode?: TreeSelectionMode;
  checked?: string[];
  defaultChecked?: string[];
  onCheckedChange?: (ids: string[]) => void;
  checkPropagation?: TreeCheckPropagation;
  rangeSelection?: boolean;
  bulkSelection?: boolean;
  renderTrailing?: (node: TreeNode) => ReactNode;
  visibleNodeIds?: string[];
  label?: string;
  emptyMessage?: string;
  showIcons?: boolean;
  className?: string;
}

export interface TreeMoveIntent {
  sourceTreeId: string;
  sourceId: string;
  targetTreeId: string;
  targetId: string;
  position: TreeDropPosition;
}
export interface TreeLoadContext {
  signal: AbortSignal;
}

export type TreeDisclosureProps = Pick<
  TreeWidgetProps,
  | 'nodes'
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'expanded'
  | 'defaultExpanded'
  | 'onExpandedChange'
  | 'label'
  | 'emptyMessage'
  | 'className'
> & { mode: 'disclosure' };

export type TreeProps = TreeWidgetProps | TreeDisclosureProps;
