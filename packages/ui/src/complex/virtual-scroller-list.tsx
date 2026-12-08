import { focusRingBorderlessClassName } from '../recipes/index.js';
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type Key,
} from 'react';
import { defaultRangeExtractor, useVirtualizer, type Range } from '@tanstack/react-virtual';
import { cn } from '../lib/utils.js';

import { ScrollerSurface } from './virtual-scroller-surface.js';
import type { IndexedListProps, VirtualScrollerListHandle } from './virtual-scroller-types.js';

/** Fixed token-height or measured rows. The host owns data fetching and stable item keys. */
export function ListViewport<T>({
  count,
  getItem,
  getItemKey,
  renderItem,
  renderPlaceholder,
  onRangeChange,
  overscan = 4,
  label,
  loading = false,
  error,
  onRetry,
  emptyMessage = '暂无项目',
  className,
  viewportClassName,
  rowClassName,
  dynamic = false,
  followOnAppend = false,
  initialPosition = 'start',
  preserveSelection = false,
  onAtEndChange,
  ref,
}: IndexedListProps<T>) {
  const viewport = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const densityAnchor = useRef<{ key: Key; relativeTop: number } | null>(null);
  const readingAnchor = useRef<{ key: Key; relativeTop: number } | null>(null);
  const dataAnchor = useRef<{ key: Key; relativeTop: number } | null>(null);
  const previousEdges = useRef<{ count: number; first: Key | null; last: Key | null } | null>(null);
  const wasAtEnd = useRef(false);
  const [rowHeight, setRowHeight] = useState(0);
  const measuredRowHeight = useRef(0);
  const itemCount = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0));
  const [focusedKey, setFocusedKey] = useState<Key | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<Key[]>([]);
  const selectedIndexes = useMemo(() => {
    const keys = new Set(selectedKeys);
    const indexes: number[] = [];
    if (keys.size)
      for (let index = 0; index < itemCount; index++)
        if (keys.has(getItemKey(index))) indexes.push(index);
    return indexes;
  }, [selectedKeys, getItemKey, itemCount]);
  useEffect(() => {
    if (!preserveSelection) {
      setSelectedKeys((current) => (current.length ? [] : current));
      return;
    }
    const capture = () => {
      const selection = document.getSelection();
      const element = viewport.current;
      const keys: Key[] = [];
      if (
        element &&
        selection &&
        !selection.isCollapsed &&
        selection.rangeCount &&
        element.contains(selection.anchorNode) &&
        element.contains(selection.focusNode)
      ) {
        const range = selection.getRangeAt(0);
        for (const row of element.querySelectorAll<HTMLElement>('[data-index]'))
          if (range.intersectsNode(row)) keys.push(getItemKey(Number(row.dataset.index)));
      }
      setSelectedKeys((current) =>
        current.length === keys.length && current.every((key, index) => key === keys[index])
          ? current
          : keys,
      );
    };
    document.addEventListener('selectionchange', capture);
    return () => document.removeEventListener('selectionchange', capture);
  }, [preserveSelection, getItemKey]);
  const focusedIndex = useMemo(() => {
    if (focusedKey === null) return -1;
    for (let index = 0; index < itemCount; index++)
      if (getItemKey(index) === focusedKey) return index;
    return -1;
  }, [focusedKey, getItemKey, itemCount]);
  const captureViewportAnchor = useCallback(() => {
    if (!viewport.current) return null;
    const viewportRect = viewport.current.getBoundingClientRect();
    const visibleRows = Array.from(viewport.current.querySelectorAll<HTMLElement>('[data-index]'))
      .map((row) => ({ row, rect: row.getBoundingClientRect() }))
      .filter(({ rect }) => rect.bottom > viewportRect.top && rect.top < viewportRect.bottom)
      .sort(
        (a, b) => Math.abs(a.rect.top - viewportRect.top) - Math.abs(b.rect.top - viewportRect.top),
      );
    const anchor = visibleRows[0];
    const index = Number(anchor?.row.dataset.index);
    return anchor && Number.isInteger(index)
      ? { key: getItemKey(index), relativeTop: anchor.rect.top - viewportRect.top }
      : null;
  }, [getItemKey]);
  const nextEdges = {
    count: itemCount,
    first: itemCount ? getItemKey(0) : null,
    last: itemCount ? getItemKey(itemCount - 1) : null,
  };
  const priorEdges = previousEdges.current;
  const appendedAtEnd =
    priorEdges &&
    followOnAppend &&
    wasAtEnd.current &&
    nextEdges.count > priorEdges.count &&
    nextEdges.first === priorEdges.first;
  if (
    priorEdges &&
    !appendedAtEnd &&
    (nextEdges.count !== priorEdges.count ||
      nextEdges.first !== priorEdges.first ||
      nextEdges.last !== priorEdges.last)
  ) {
    dataAnchor.current = readingAnchor.current;
  }
  previousEdges.current = nextEdges;
  let dataAnchorIndex = -1;
  if (dataAnchor.current) {
    while (
      ++dataAnchorIndex < itemCount &&
      getItemKey(dataAnchorIndex) !== dataAnchor.current.key
    ) {
      /* stable-key lookup */
    }
    if (dataAnchorIndex >= itemCount) dataAnchorIndex = -1;
  }
  const virtualizer = useVirtualizer<HTMLDivElement, HTMLDivElement>({
    // Row measurements can notify during React's commit; avoid nested flushSync.
    useFlushSync: false,
    count: itemCount,
    getScrollElement: () => viewport.current,
    estimateSize: useCallback(() => rowHeight || 1, [rowHeight]),
    getItemKey,
    overscan: Math.max(0, Math.floor(Number.isFinite(overscan) ? overscan : 0)),
    enabled: rowHeight > 0 && !error,
    anchorTo: followOnAppend ? 'end' : 'start',
    followOnAppend,
    initialOffset: initialPosition === 'end' ? () => Number.MAX_SAFE_INTEGER : 0,
    rangeExtractor: useCallback(
      (range: Range) => {
        const indexes = defaultRangeExtractor(range);
        const retained = [...new Set([focusedIndex, dataAnchorIndex, ...selectedIndexes])].filter(
          (index) => index >= 0 && !indexes.includes(index),
        );
        return retained.length ? [...indexes, ...retained].sort((a, b) => a - b) : indexes;
      },
      [dataAnchorIndex, focusedIndex, selectedIndexes],
    ),
  });
  virtualizer.shouldAdjustScrollPositionOnItemSizeChange = (item) => {
    if (followOnAppend && wasAtEnd.current) return true;
    const scrollOffset = virtualizer.scrollOffset ?? 0;
    return scrollOffset > 1 && item.start < scrollOffset + 1;
  };
  const initiallyAligned = useRef(false);
  useLayoutEffect(() => {
    if (initiallyAligned.current || initialPosition !== 'end' || !rowHeight || !itemCount) return;
    let frame = 0;
    let attempts = 0;
    const element = viewport.current;
    const stop = () => {
      initiallyAligned.current = true;
      cancelAnimationFrame(frame);
    };
    element?.addEventListener('wheel', stop, { passive: true });
    element?.addEventListener('touchstart', stop, { passive: true });
    element?.addEventListener('keydown', stop);
    element?.addEventListener('pointerdown', stop);
    const align = () => {
      if (initiallyAligned.current) return;
      virtualizer.scrollToEnd({ behavior: 'auto' });
      attempts++;
      if (attempts < 8) frame = requestAnimationFrame(align);
      else initiallyAligned.current = true;
    };
    frame = requestAnimationFrame(align);
    return () => {
      cancelAnimationFrame(frame);
      element?.removeEventListener('wheel', stop);
      element?.removeEventListener('touchstart', stop);
      element?.removeEventListener('keydown', stop);
      element?.removeEventListener('pointerdown', stop);
    };
  }, [initialPosition, rowHeight, itemCount, virtualizer]);
  useLayoutEffect(() => {
    const element = probe.current;
    if (!element) return;
    const update = () => {
      const nextHeight = element.getBoundingClientRect().height;
      setRowHeight((currentHeight) => {
        if (currentHeight > 0 && nextHeight !== currentHeight)
          densityAnchor.current ??= captureViewportAnchor();
        return nextHeight;
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    const densityRoot = viewport.current?.closest('[data-density]') ?? document.documentElement;
    const densityObserver = new MutationObserver(() => {
      // The attribute mutation has already changed CSS geometry; use the last
      // reading position rather than capturing the resized row's displacement.
      densityAnchor.current = readingAnchor.current ?? captureViewportAnchor();
    });
    densityObserver.observe(densityRoot, { attributes: true, attributeFilter: ['data-density'] });
    return () => {
      observer.disconnect();
      densityObserver.disconnect();
    };
  }, [captureViewportAnchor, virtualizer]);
  useLayoutEffect(() => {
    if (!rowHeight || measuredRowHeight.current === rowHeight) return;
    measuredRowHeight.current = rowHeight;
    const anchor = densityAnchor.current;
    // Keep the density anchor mounted while the new measurements commit.
    // React may batch the range update, so immediate scrolling alone is insufficient.
    if (anchor) dataAnchor.current = anchor;
    virtualizer.measure();
    if (!anchor) return;
    densityAnchor.current = null;
    let index = 0;
    while (index < itemCount && getItemKey(index) !== anchor.key) index++;
    if (index >= itemCount) return;
    virtualizer.scrollToIndex(index, { align: 'start' });
    if (anchor.relativeTop) virtualizer.scrollBy(-anchor.relativeTop);
  }, [getItemKey, itemCount, rowHeight, virtualizer]);
  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const pending = dataAnchor.current;
    if (!pending) {
      readingAnchor.current = captureViewportAnchor();
      return;
    }
    let frame = 0;
    let attempts = 0;
    const correct = () => {
      if (dataAnchor.current !== pending) return;
      const anchoredRow = Array.from(element.querySelectorAll<HTMLElement>('[data-index]')).find(
        (row) => {
          const index = Number(row.dataset.index);
          return Number.isInteger(index) && getItemKey(index) === pending.key;
        },
      );
      if (anchoredRow) {
        const currentTop =
          anchoredRow.getBoundingClientRect().top - element.getBoundingClientRect().top;
        const difference = currentTop - pending.relativeTop;
        if (Math.abs(difference) > 0.5) element.scrollTop += difference;
        // ResizeObserver may deliver more measurements after the first aligned
        // frame. Retain the anchor through the bounded settling window.
        if (attempts >= 7) {
          dataAnchor.current = null;
          readingAnchor.current = captureViewportAnchor();
          wasAtEnd.current = element.scrollHeight - element.clientHeight - element.scrollTop <= 1;
          return;
        }
      }
      attempts++;
      frame = requestAnimationFrame(correct);
    };
    frame = requestAnimationFrame(correct);
    return () => cancelAnimationFrame(frame);
  });
  useLayoutEffect(() => {
    if (focusedKey !== null && focusedIndex < 0) {
      viewport.current?.focus({ preventScroll: true });
      setFocusedKey(null);
    }
  }, [focusedKey, focusedIndex]);
  const clearScrollCorrection = useCallback(() => {
    // An explicit jump supersedes pending restoration from data or density changes.
    dataAnchor.current = null;
    densityAnchor.current = null;
    wasAtEnd.current = false;
  }, []);
  const scrollToIndex = useCallback<VirtualScrollerListHandle['scrollToIndex']>(
    (index, align = 'auto') => {
      if (!itemCount || !Number.isFinite(index)) return;
      clearScrollCorrection();
      virtualizer.scrollToIndex(Math.min(itemCount - 1, Math.max(0, Math.floor(index))), {
        align,
      });
    },
    [clearScrollCorrection, itemCount, virtualizer],
  );
  useImperativeHandle(
    ref,
    () => ({
      scrollToIndex,
      scrollToEnd: () => {
        if (!itemCount) return;
        clearScrollCorrection();
        virtualizer.scrollToEnd({ behavior: 'auto' });
      },
      isAtEnd: (threshold) => virtualizer.isAtEnd(threshold),
    }),
    [clearScrollCorrection, itemCount, scrollToIndex, virtualizer],
  );
  const rows = virtualizer.getVirtualItems();
  const start = rows[0]?.index ?? -1;
  const end = rows[rows.length - 1]?.index ?? -1;
  const visibleStart = virtualizer.range?.startIndex ?? -1;
  const visibleEnd = virtualizer.range?.endIndex ?? -1;
  const callback = useRef(onRangeChange);
  callback.current = onRangeChange;
  useEffect(() => {
    callback.current?.({
      startIndex: start,
      endIndex: end,
      visibleStartIndex: visibleStart,
      visibleEndIndex: visibleEnd,
    });
  }, [start, end, visibleStart, visibleEnd]);
  return (
    <ScrollerSurface
      mode="list"
      className={className}
      empty={!itemCount}
      loading={loading}
      error={error}
      emptyMessage={emptyMessage}
      onRetry={onRetry}
      probe={
        <div
          ref={probe}
          aria-hidden="true"
          className="pointer-events-none invisible absolute h-[var(--rui-row-height)] w-0"
        />
      }
    >
      <div
        ref={viewport}
        role="list"
        aria-label={label}
        aria-busy={loading}
        tabIndex={0}
        className={cn(
          'h-80 overflow-auto outline-none',
          focusRingBorderlessClassName,
          viewportClassName,
        )}
        onScroll={(event) => {
          const element = event.currentTarget;
          readingAnchor.current = captureViewportAnchor();
          wasAtEnd.current = element.scrollHeight - element.clientHeight - element.scrollTop <= 1;
          onAtEndChange?.(wasAtEnd.current);
        }}
        onFocusCapture={(event) => {
          const row = (event.target as HTMLElement).closest<HTMLElement>('[data-index]');
          if (row) setFocusedKey(getItemKey(Number(row.dataset.index)));
        }}
        onBlurCapture={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node))
            setFocusedKey(null);
        }}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            scrollToIndex(
              event.key === 'Home' ? 0 : itemCount - 1,
              event.key === 'Home' ? 'start' : 'end',
            );
          }
        }}
      >
        <div
          role="presentation"
          className="relative w-full"
          style={{ height: virtualizer.getTotalSize() }}
        >
          {rows.map((row) => {
            const item = getItem(row.index);
            return (
              <div
                key={row.key}
                ref={dynamic ? virtualizer.measureElement : undefined}
                role="listitem"
                aria-posinset={row.index + 1}
                aria-setsize={itemCount}
                data-index={row.index}
                className={cn(
                  'absolute top-0 left-0 flex w-full min-w-0 items-center border-b border-border px-[var(--rui-cell-padding-x)]',
                  dynamic && 'min-h-[var(--rui-row-height)] py-[var(--rui-cell-padding-y)]',
                  rowClassName,
                )}
                style={{
                  height: dynamic ? undefined : row.size,
                  transform: `translateY(${row.start}px)`,
                }}
              >
                {item === undefined
                  ? (renderPlaceholder?.(row.index) ?? (
                      <span className="text-muted-foreground">加载第 {row.index + 1} 项…</span>
                    ))
                  : renderItem(item, row.index)}
              </div>
            );
          })}
        </div>
      </div>
    </ScrollerSurface>
  );
}
