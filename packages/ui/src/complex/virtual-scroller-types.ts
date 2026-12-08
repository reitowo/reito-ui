import type { Key, ReactNode, Ref } from 'react';

export interface ScrollerSurfaceProps {
  label: string;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  emptyMessage?: string;
  className?: string;
  viewportClassName?: string;
}

export interface VirtualScrollerListRange {
  startIndex: number;
  endIndex: number;
  visibleStartIndex: number;
  visibleEndIndex: number;
}
export interface VirtualScrollerListHandle {
  scrollToIndex: (index: number, align?: 'start' | 'center' | 'end' | 'auto') => void;
  scrollToEnd: () => void;
  isAtEnd: (threshold?: number) => boolean;
}
export interface IndexedListProps<T> extends ScrollerSurfaceProps {
  count: number;
  getItem: (index: number) => T | undefined;
  getItemKey: (index: number) => Key;
  renderItem: (item: T, index: number) => ReactNode;
  renderPlaceholder?: (index: number) => ReactNode;
  onRangeChange?: (range: VirtualScrollerListRange) => void;
  onAtEndChange?: (atEnd: boolean) => void;
  preserveSelection?: boolean;
  overscan?: number;
  rowClassName?: string;
  /** Measure rendered rows and retain their stable-key anchor across data changes. */
  dynamic?: boolean;
  /** Stay at the end only when the viewport was already at the end before an append. */
  followOnAppend?: boolean;
  /** Initial viewport edge. Useful for logs and feeds that open at the latest item. */
  initialPosition?: 'start' | 'end';
  ref?: Ref<VirtualScrollerListHandle>;
}

type GridAlign = 'start' | 'center' | 'end' | 'auto';
export interface VirtualScrollerGridRange {
  rowStartIndex: number;
  rowEndIndex: number;
  visibleRowStartIndex: number;
  visibleRowEndIndex: number;
  columnStartIndex: number;
  columnEndIndex: number;
  visibleColumnStartIndex: number;
  visibleColumnEndIndex: number;
}
export interface VirtualScrollerGridHandle {
  scrollToCell: (
    rowIndex: number,
    columnIndex: number,
    align?: { row?: GridAlign; column?: GridAlign },
  ) => void;
}
export interface VirtualScrollerGridProps extends ScrollerSurfaceProps {
  mode: 'grid';
  rowCount: number;
  columnCount: number;
  getRowKey: (rowIndex: number) => Key;
  getColumnKey: (columnIndex: number) => Key;
  getCellKey: (rowIndex: number, columnIndex: number) => Key;
  renderCell: (rowIndex: number, columnIndex: number) => ReactNode;
  onRangeChange?: (range: VirtualScrollerGridRange) => void;
  overscanRows?: number;
  overscanColumns?: number;
  rowSize?: number;
  columnSize?: number;
  ref?: Ref<VirtualScrollerGridHandle>;
}

export type VirtualScrollerListProps<T> = Omit<
  IndexedListProps<T>,
  'count' | 'getItem' | 'getItemKey'
> & { mode?: 'list' } & (
    | { items: readonly T[]; getItemKey?: (index: number) => Key; count?: never; getItem?: never }
    | {
        items?: never;
        count: number;
        getItem: (index: number) => T | undefined;
        getItemKey: (index: number) => Key;
      }
  );

export type VirtualScrollerProps<T> = VirtualScrollerListProps<T> | VirtualScrollerGridProps;
