import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '../primitives/button.js';
import { Spinner } from '../primitives/spinner.js';
import type { TreeNode, TreeWidgetProps } from './tree-types.js';

type LoadStatus = 'idle' | 'loading' | 'loaded' | 'error';
interface LoadEntry {
  status: LoadStatus;
  children?: TreeNode[];
  inputChildren?: TreeNode[];
  error?: unknown;
}

/** Resolves expanded branches and cancels superseded or collapsed requests. */
export function useTreeBranches({
  nodes,
  loadChildren,
  expanded,
  refreshKey,
  loadingLabel = '正在加载',
  retryLabel = '重试',
  loadErrorLabel = (_node, error) => (error instanceof Error ? error.message : '加载失败'),
  onResolvedNodesChange,
  emptyMessage,
}: Pick<
  TreeWidgetProps,
  | 'nodes'
  | 'loadChildren'
  | 'refreshKey'
  | 'loadingLabel'
  | 'retryLabel'
  | 'loadErrorLabel'
  | 'onResolvedNodesChange'
  | 'emptyMessage'
> & { expanded: string[] }) {
  const [loads, setLoads] = useState(() => new Map<string, LoadEntry>());
  const loadsRef = useRef(loads);
  loadsRef.current = loads;
  const jobs = useRef(new Map<string, { abort: AbortController }>());
  const { resolvedNodes, nodeIndex } = useMemo(() => {
    const nodeIndex = new Map<string, { node: TreeNode; inputChildren?: TreeNode[] }>();
    // Keep the host's array references when no fetched children need inserting.
    // A later host edit takes precedence over the cached branch it replaced.
    const resolve = (items: TreeNode[]): TreeNode[] => {
      let result = items;
      items.forEach((input, index) => {
        const entry = loads.get(input.id);
        const loaded =
          entry?.children && input.children === entry.inputChildren
            ? entry.children
            : input.children;
        const children = loaded ? resolve(loaded) : undefined;
        const node = input.children === children ? input : { ...input, children };
        nodeIndex.set(node.id, { node, inputChildren: input.children });
        if (node === input) return;
        if (result === items) result = [...items];
        result[index] = node;
      });
      return result;
    };
    return { resolvedNodes: loadChildren ? resolve(nodes) : nodes, nodeIndex };
  }, [loads, nodes, loadChildren]);
  useEffect(() => onResolvedNodesChange?.(resolvedNodes), [resolvedNodes, onResolvedNodesChange]);
  const startLoad = useCallback(
    (id: string, force = false) => {
      const indexed = nodeIndex.get(id);
      const node = indexed?.node;
      if (!loadChildren || !node?.loadable || (!force && jobs.current.has(id))) return;
      const previous = loadsRef.current.get(id);
      if (
        !force &&
        (previous?.status === 'loaded' ||
          previous?.status === 'loading' ||
          previous?.status === 'error')
      )
        return;
      jobs.current.get(id)?.abort.abort();
      const job = { abort: new AbortController() };
      jobs.current.set(id, job);
      setLoads((current) => {
        const next = new Map(current);
        next.set(id, { ...current.get(id), status: 'loading', error: undefined });
        return next;
      });
      void Promise.resolve()
        .then(() => loadChildren(node, { signal: job.abort.signal }))
        .then((children) => {
          if (jobs.current.get(id) !== job || job.abort.signal.aborted) return;
          jobs.current.delete(id);
          setLoads((current) => {
            const next = new Map(current);
            next.set(id, { status: 'loaded', children, inputChildren: indexed?.inputChildren });
            return next;
          });
        })
        .catch((error) => {
          if (jobs.current.get(id) !== job || job.abort.signal.aborted) return;
          jobs.current.delete(id);
          setLoads((current) => {
            const next = new Map(current);
            next.set(id, { ...current.get(id), status: 'error', error });
            return next;
          });
        });
    },
    [loadChildren, nodeIndex],
  );
  useEffect(() => {
    for (const id of expanded) startLoad(id);
  }, [expanded, startLoad]);
  useEffect(() => {
    const expandedSet = new Set(expanded);
    for (const [id, job] of jobs.current)
      if (!expandedSet.has(id) || !nodeIndex.has(id)) {
        job.abort.abort();
        jobs.current.delete(id);
        setLoads((current) => {
          const updated = new Map(current);
          const entry = updated.get(id);
          if (entry?.status === 'loading')
            updated.set(id, entry.children ? { ...entry, status: 'loaded' } : { status: 'idle' });
          return updated;
        });
      }
  }, [expanded, nodeIndex]);
  const previousRefresh = useRef(refreshKey);
  useEffect(() => {
    if (Object.is(previousRefresh.current, refreshKey)) return;
    previousRefresh.current = refreshKey;
    for (const id of expanded) startLoad(id, true);
  }, [expanded, refreshKey, startLoad]);
  useEffect(
    () => () => {
      for (const job of jobs.current.values()) job.abort.abort();
      jobs.current.clear();
    },
    [],
  );
  const displayNodes = useMemo(() => {
    if (!loadChildren) return nodes;
    const map = (items: TreeNode[]): TreeNode[] =>
      items.map((node) => {
        const entry = loads.get(node.id);
        return {
          ...node,
          busy: entry?.status === 'loading' || node.busy,
          emptyMessage:
            entry?.status === 'loading' || entry?.status === 'error'
              ? null
              : node.emptyMessage === undefined
                ? (emptyMessage ?? '没有子节点')
                : node.emptyMessage,
          children: node.children ? map(node.children) : node.loadable ? [] : undefined,
        };
      });
    return map(resolvedNodes);
  }, [emptyMessage, loads, resolvedNodes, nodes, loadChildren]);
  return {
    rows: displayNodes,
    nodes: resolvedNodes,
    renderLoadState(node: TreeNode) {
      const asyncNode = nodeIndex.get(node.id)?.node;
      const entry = loads.get(node.id);
      if (!asyncNode?.loadable || !entry || entry.status === 'idle' || entry.status === 'loaded')
        return null;
      if (entry.status === 'loading')
        return (
          <span
            data-load-state="loading"
            role="status"
            className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground"
          >
            <Spinner className="size-3" aria-hidden="true" />
            {loadingLabel}
          </span>
        );
      return (
        <span
          data-load-state="error"
          className="ml-auto inline-flex min-w-0 shrink-0 items-center gap-1 text-xs text-destructive"
          role="alert"
        >
          <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
          <span className="max-w-40 truncate">{loadErrorLabel(asyncNode, entry.error)}</span>
          <Button
            variant="ghost"
            size="xs"
            onClick={(event) => {
              event.stopPropagation();
              startLoad(node.id, true);
            }}
            onKeyDown={(event) => event.stopPropagation()}
          >
            {retryLabel}
          </Button>
        </span>
      );
    },
  };
}
