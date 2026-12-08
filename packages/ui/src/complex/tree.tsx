import { useId, useState } from 'react';
import { TreeItems } from './tree-items.js';
import { useTreeBranches } from './tree-loading.js';
import { TreeNavigation } from './tree-navigation.js';
import { useTreeReorder } from './tree-reorder.js';
import type { TreeProps, TreeWidgetProps } from './tree-types.js';

export type {
  TreeCheckPropagation,
  TreeDisclosureProps,
  TreeDropPosition,
  TreeLoadContext,
  TreeMoveIntent,
  TreeNode,
  TreeProps,
  TreeSelectionMode,
  TreeWidgetProps,
} from './tree-types.js';
export { moveTreeNode, transferTreeNode } from './tree-reorder.js';

function TreeWidget(props: TreeWidgetProps) {
  const generatedId = useId();
  const [open, setOpen] = useState(props.defaultExpanded ?? []);
  const expanded = props.expanded ?? open;
  const changeExpanded = (next: string[]) => {
    if (props.expanded === undefined) setOpen(next);
    props.onExpandedChange?.(next);
  };
  const branches = useTreeBranches({ ...props, expanded });
  const reorder = useTreeReorder({
    ...props,
    treeId: props.treeId ?? generatedId,
    nodes: branches.nodes,
    expanded,
    onExpandedChange: changeExpanded,
  });
  return (
    <>
      <TreeItems
        {...props}
        nodes={branches.rows}
        expanded={expanded}
        onExpandedChange={changeExpanded}
        getItemInteraction={reorder.getItemInteraction}
        renderTrailing={
          props.loadChildren
            ? (node) => (
                <>
                  {props.renderTrailing?.(node)}
                  {branches.renderLoadState(node)}
                </>
              )
            : props.renderTrailing
        }
      />
      {props.onMove && (
        <span role="status" aria-live="polite" className="sr-only">
          {reorder.announcement}
        </span>
      )}
    </>
  );
}

/** ARIA tree with optional checkbox selection, asynchronous branches and reordering. */
export function Tree(props: TreeProps) {
  return props.mode === 'disclosure' ? <TreeNavigation {...props} /> : <TreeWidget {...props} />;
}
