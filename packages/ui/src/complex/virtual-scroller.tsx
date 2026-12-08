import { useCallback } from 'react';
import { GridViewport } from './virtual-scroller-grid.js';
import { ListViewport } from './virtual-scroller-list.js';
import type { VirtualScrollerListProps, VirtualScrollerProps } from './virtual-scroller-types.js';

export type {
  VirtualScrollerGridHandle,
  VirtualScrollerGridProps,
  VirtualScrollerGridRange,
  VirtualScrollerListHandle,
  VirtualScrollerListProps,
  VirtualScrollerListRange,
  VirtualScrollerProps,
} from './virtual-scroller-types.js';

const indexKey = (index: number) => index;

function ScrollerList<T>(props: VirtualScrollerListProps<T>) {
  const getArrayItem = useCallback((index: number) => props.items?.[index], [props.items]);
  return (
    <ListViewport
      {...props}
      count={props.items?.length ?? props.count ?? 0}
      getItem={props.getItem ?? getArrayItem}
      getItemKey={props.getItemKey ?? indexKey}
    />
  );
}

/** Window a vertical list or a two-axis grid, with bounded DOM and stable keyboard focus. */
export function VirtualScroller<T>(props: VirtualScrollerProps<T>) {
  return props.mode === 'grid' ? <GridViewport {...props} /> : <ScrollerList {...props} />;
}
