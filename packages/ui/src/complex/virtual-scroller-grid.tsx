import { focusRingBorderlessClassName } from '../recipes/index.js';
import {
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Key,
} from 'react';
import { defaultRangeExtractor, useVirtualizer, type Range } from '@tanstack/react-virtual';
import { cn } from '../lib/utils.js';

import { ScrollerSurface } from './virtual-scroller-surface.js';
import type {
  VirtualScrollerGridProps,
  VirtualScrollerGridRange,
} from './virtual-scroller-types.js';

const boundedCount = (value: number) => Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
const boundedOverscan = (value: number) =>
  Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
const explicitSize = (value: number | undefined) =>
  value !== undefined && Number.isFinite(value) && value > 0 ? value : undefined;

/** Two-axis fixed-size window. The host owns data loading and stable row, column and cell identities. */
export function GridViewport({
  rowCount,
  columnCount,
  getRowKey,
  getColumnKey,
  getCellKey,
  renderCell,
  onRangeChange,
  overscanRows = 2,
  overscanColumns = 1,
  rowSize,
  columnSize,
  label,
  loading = false,
  error,
  onRetry,
  emptyMessage = '暂无单元格',
  className,
  viewportClassName,
  ref,
}: VirtualScrollerGridProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const [tokenSize, setTokenSize] = useState({ row: 0, column: 0 });
  const rowsTotal = boundedCount(rowCount);
  const columnsTotal = boundedCount(columnCount);
  const resolvedRowSize = explicitSize(rowSize) ?? tokenSize.row;
  const resolvedColumnSize = explicitSize(columnSize) ?? tokenSize.column;
  const [active, setActive] = useState({ row: 0, column: 0 });
  const gridId = useId();
  // Derive a whitespace-free ID from the business key without retaining every visited cell.
  const cellDomId = (key: Key) =>
    `${gridId}-cell-${typeof key}-${encodeURIComponent(JSON.stringify(String(key)))}`;
  const includeActive = useCallback(
    (index: number, count: number) => (range: Range) => {
      const indexes = defaultRangeExtractor(range);
      return index >= 0 && index < count && !indexes.includes(index)
        ? [...indexes, index].sort((a, b) => a - b)
        : indexes;
    },
    [],
  );
  const rowVirtualizer = useVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: rowsTotal,
    getScrollElement: () => viewport.current,
    estimateSize: useCallback(() => resolvedRowSize || 1, [resolvedRowSize]),
    getItemKey: getRowKey,
    overscan: boundedOverscan(overscanRows),
    enabled: resolvedRowSize > 0 && !error,
    rangeExtractor: useCallback(includeActive(active.row, rowsTotal), [
      active.row,
      includeActive,
      rowsTotal,
    ]),
  });
  const columnVirtualizer = useVirtualizer<HTMLDivElement, HTMLDivElement>({
    horizontal: true,
    count: columnsTotal,
    getScrollElement: () => viewport.current,
    estimateSize: useCallback(() => resolvedColumnSize || 1, [resolvedColumnSize]),
    getItemKey: getColumnKey,
    overscan: boundedOverscan(overscanColumns),
    enabled: resolvedColumnSize > 0 && !error,
    rangeExtractor: useCallback(includeActive(active.column, columnsTotal), [
      active.column,
      columnsTotal,
      includeActive,
    ]),
  });
  useLayoutEffect(() => {
    const element = probe.current;
    if (!element) return;
    const update = () =>
      setTokenSize({
        row: element.getBoundingClientRect().height,
        column: element.getBoundingClientRect().width,
      });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    rowVirtualizer.measure();
  }, [resolvedRowSize, rowVirtualizer]);
  useLayoutEffect(() => {
    columnVirtualizer.measure();
  }, [columnVirtualizer, resolvedColumnSize]);
  useEffect(() => {
    if (!rowsTotal || !columnsTotal) return;
    setActive((current) => ({
      row: Math.min(current.row, rowsTotal - 1),
      column: Math.min(current.column, columnsTotal - 1),
    }));
  }, [columnsTotal, rowsTotal]);
  useImperativeHandle(
    ref,
    () => ({
      scrollToCell: (rowIndex, columnIndex, align = {}) => {
        if (
          !rowsTotal ||
          !columnsTotal ||
          !Number.isFinite(rowIndex) ||
          !Number.isFinite(columnIndex)
        )
          return;
        const next = {
          row: Math.min(rowsTotal - 1, Math.max(0, Math.floor(rowIndex))),
          column: Math.min(columnsTotal - 1, Math.max(0, Math.floor(columnIndex))),
        };
        setActive(next);
        rowVirtualizer.scrollToIndex(next.row, { align: align.row ?? 'auto' });
        columnVirtualizer.scrollToIndex(next.column, { align: align.column ?? 'auto' });
      },
    }),
    [columnVirtualizer, columnsTotal, rowVirtualizer, rowsTotal],
  );
  const rows = rowVirtualizer.getVirtualItems();
  const columns = columnVirtualizer.getVirtualItems();
  const callback = useRef(onRangeChange);
  callback.current = onRangeChange;
  const range: VirtualScrollerGridRange = {
    rowStartIndex: rows[0]?.index ?? -1,
    rowEndIndex: rows.at(-1)?.index ?? -1,
    visibleRowStartIndex: rowVirtualizer.range?.startIndex ?? -1,
    visibleRowEndIndex: rowVirtualizer.range?.endIndex ?? -1,
    columnStartIndex: columns[0]?.index ?? -1,
    columnEndIndex: columns.at(-1)?.index ?? -1,
    visibleColumnStartIndex: columnVirtualizer.range?.startIndex ?? -1,
    visibleColumnEndIndex: columnVirtualizer.range?.endIndex ?? -1,
  };
  useEffect(() => {
    callback.current?.(range);
  }, [
    range.rowStartIndex,
    range.rowEndIndex,
    range.visibleRowStartIndex,
    range.visibleRowEndIndex,
    range.columnStartIndex,
    range.columnEndIndex,
    range.visibleColumnStartIndex,
    range.visibleColumnEndIndex,
  ]);
  const activeKey = rowsTotal && columnsTotal ? getCellKey(active.row, active.column) : null;
  const move = (row: number, column: number) => {
    const next = {
      row: Math.min(rowsTotal - 1, Math.max(0, row)),
      column: Math.min(columnsTotal - 1, Math.max(0, column)),
    };
    setActive(next);
    rowVirtualizer.scrollToIndex(next.row, { align: 'auto' });
    columnVirtualizer.scrollToIndex(next.column, { align: 'auto' });
  };
  return (
    <ScrollerSurface
      mode="grid"
      className={className}
      empty={!rowsTotal || !columnsTotal}
      loading={loading}
      error={error}
      emptyMessage={emptyMessage}
      onRetry={onRetry}
      probe={
        <div
          ref={probe}
          aria-hidden="true"
          className="pointer-events-none invisible absolute h-[var(--rui-row-height)] w-[var(--rui-virtual-column-width)]"
        />
      }
    >
      <div
        ref={viewport}
        role="grid"
        aria-label={label}
        aria-busy={loading}
        aria-rowcount={rowsTotal}
        aria-colcount={columnsTotal}
        aria-activedescendant={activeKey === null ? undefined : cellDomId(activeKey)}
        tabIndex={0}
        className={cn(
          'h-80 overflow-auto outline-none',
          focusRingBorderlessClassName,
          viewportClassName,
        )}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          const keys: Record<string, [number, number]> = {
            ArrowUp: [active.row - 1, active.column],
            ArrowDown: [active.row + 1, active.column],
            ArrowLeft: [active.row, active.column - 1],
            ArrowRight: [active.row, active.column + 1],
            Home: [0, 0],
            End: [rowsTotal - 1, columnsTotal - 1],
          };
          const next = keys[event.key];
          if (!next) return;
          event.preventDefault();
          move(...next);
        }}
      >
        <div role="presentation" className="relative">
          {/* One pixel at the far corner defines both native scroll extents without a full-grid surface. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-px"
            style={{
              top: Math.max(0, rowVirtualizer.getTotalSize() - 1),
              left: Math.max(0, columnVirtualizer.getTotalSize() - 1),
            }}
          />
          {rows.map((row) => (
            <div
              key={row.key}
              role="row"
              aria-rowindex={row.index + 1}
              data-row-index={row.index}
              className="absolute top-0 left-0 w-full"
              style={{
                height: row.size,
                transform: `translateY(${row.start}px)`,
              }}
            >
              {columns.map((column) => {
                const key = getCellKey(row.index, column.index);
                const selected = row.index === active.row && column.index === active.column;
                return (
                  <div
                    key={key}
                    id={cellDomId(key)}
                    role="gridcell"
                    aria-colindex={column.index + 1}
                    data-cell-key={String(key)}
                    data-row-key={String(row.key)}
                    data-column-key={String(column.key)}
                    className="absolute top-0 left-0 flex min-w-0 items-center overflow-hidden border-r border-b border-border px-[var(--rui-cell-padding-x)] data-[active=true]:bg-[var(--rui-active)]"
                    data-active={selected || undefined}
                    style={{
                      height: row.size,
                      width: column.size,
                      transform: `translateX(${column.start}px)`,
                    }}
                    onMouseDown={() => setActive({ row: row.index, column: column.index })}
                  >
                    {renderCell(row.index, column.index)}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </ScrollerSurface>
  );
}
