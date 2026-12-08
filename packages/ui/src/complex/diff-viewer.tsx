import { Fragment, useState } from 'react';
import { Code2, FileDiff, MoreHorizontal, WrapText } from 'lucide-react';
import { Button } from '../primitives/button.js';
import { panelSurfaceClassName } from '../recipes/index.js';
import { cx } from './shared.js';

export interface DiffSourceLine {
  lineNumber: number;
  text: string;
}
export type DiffRow = { id: string } & (
  | { kind: 'context'; before: DiffSourceLine; after: DiffSourceLine }
  | { kind: 'change'; before: DiffSourceLine; after?: DiffSourceLine }
  | { kind: 'change'; before?: DiffSourceLine; after: DiffSourceLine }
);
export interface DiffHunk {
  id: string;
  header: string;
  rows: DiffRow[];
}
export type DiffView = 'inline' | 'split';
export interface DiffViewerProps {
  hunks: DiffHunk[];
  filename?: string;
  beforeLabel?: string;
  afterLabel?: string;
  view?: DiffView;
  defaultView?: DiffView;
  onViewChange?: (view: DiffView) => void;
  defaultWrap?: boolean;
  /** Unchanged lines kept at each end of a long context block. Infinity shows all. */
  contextLines?: number;
  binary?: boolean;
  error?: string;
  onRetry?: () => void;
  emptyMessage?: string;
  className?: string;
}

const cellPadding = 'px-[var(--rui-cell-padding-x)] py-[var(--rui-cell-padding-y)]';
// Source rows share one baseline; table-content padding would separate every line.
const codeCellPadding = 'px-[var(--rui-cell-padding-x)] py-0 align-top';

type ContextFold = { id: string; kind: 'fold'; rows: DiffRow[] };

function foldContext(rows: DiffRow[], context: number) {
  const result: (DiffRow | ContextFold)[] = [];
  let index = 0;
  while (index < rows.length) {
    if (rows[index]!.kind === 'change') {
      result.push(rows[index++]!);
      continue;
    }
    const start = index;
    while (rows[index]?.kind === 'context') index++;
    if (index - start <= context * 2 + 1) result.push(...rows.slice(start, index));
    else {
      result.push(...rows.slice(start, start + context));
      result.push({
        id: rows[start]!.id,
        kind: 'fold',
        rows: rows.slice(start + context, index - context),
      });
      result.push(...rows.slice(index - context, index));
    }
  }
  return result;
}

/** Emphasize the changed substring while leaving common context easy to scan. */
function lineText(text: string, other: string | undefined, kind: 'context' | 'added' | 'removed') {
  if (!text || other === undefined || other === text || kind === 'context') return text || ' ';
  const current = Array.from(text);
  const previous = Array.from(other);
  const shortest = Math.min(current.length, previous.length);
  let start = 0;
  let tail = 0;
  while (start < shortest && current[start] === previous[start]) start++;
  while (tail < shortest - start && current.at(-1 - tail) === previous.at(-1 - tail)) tail++;
  const end = current.length - tail;
  if (start === end) return text;
  return (
    <>
      {current.slice(0, start).join('')}
      <mark
        data-slot="diff-highlight"
        className={
          kind === 'added' ? 'bg-success/25 text-inherit' : 'bg-destructive/25 text-inherit'
        }
      >
        {current.slice(start, end).join('')}
      </mark>
      {current.slice(end).join('')}
    </>
  );
}

function LineMark({ kind }: { kind: 'context' | 'added' | 'removed' }) {
  return (
    <>
      <span className="sr-only">
        {kind === 'added' ? '新增行' : kind === 'removed' ? '删除行' : '未修改行'}
      </span>
      <span aria-hidden="true">{kind === 'added' ? '+' : kind === 'removed' ? '−' : ' '}</span>
    </>
  );
}

/** Hosts supply both the diff and any before/after pairing. This viewer does not calculate a diff. */
export function DiffViewer({
  hunks,
  filename = '文件差异',
  beforeLabel = '修改前',
  afterLabel = '修改后',
  view,
  defaultView = 'inline',
  onViewChange,
  defaultWrap = false,
  contextLines = 3,
  binary = false,
  error,
  onRetry,
  emptyMessage = '没有提供文本差异',
  className,
}: DiffViewerProps) {
  const [internalView, setInternalView] = useState<DiffView>(defaultView);
  const [wrap, setWrap] = useState(defaultWrap);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const activeView = view ?? internalView;
  const columns = activeView === 'inline' ? 4 : 6;
  const context = Number.isFinite(contextLines) ? Math.max(0, Math.floor(contextLines)) : Infinity;
  const visibleHunks = hunks.filter((hunk) => hunk.rows.length > 0);
  const codeClass = cx(
    'block font-mono',
    wrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre',
  );
  const additions = hunks
    .flatMap((hunk) => hunk.rows)
    .filter((row) => row.kind === 'change' && row.after).length;
  const removals = hunks
    .flatMap((hunk) => hunk.rows)
    .filter((row) => row.kind === 'change' && row.before).length;
  const available = !error && !binary && visibleHunks.length > 0;

  function changeView(next: DiffView) {
    if (view === undefined) setInternalView(next);
    onViewChange?.(next);
  }

  function inlineLine(row: DiffRow, kind: 'context' | 'added' | 'removed') {
    const line = kind === 'removed' ? row.before : row.after;
    if (!line) return null;
    return (
      <tr
        key={`${row.id}-${kind}`}
        className={cx(
          kind === 'added' && 'bg-success/10',
          kind === 'removed' && 'bg-destructive/10',
        )}
      >
        <td className={cx(codeCellPadding, 'w-12 text-right text-muted-foreground')}>
          {kind === 'added' ? '' : row.before?.lineNumber}
        </td>
        <td className={cx(codeCellPadding, 'w-12 text-right text-muted-foreground')}>
          {kind === 'removed' ? '' : row.after?.lineNumber}
        </td>
        <td className={cx(codeCellPadding, 'w-8 text-center')}>
          <LineMark kind={kind} />
        </td>
        <td className={codeCellPadding}>
          <code className={codeClass}>
            {lineText(line.text, kind === 'added' ? row.before?.text : row.after?.text, kind)}
          </code>
        </td>
      </tr>
    );
  }

  function splitSide(
    line: DiffSourceLine | undefined,
    other: DiffSourceLine | undefined,
    kind: 'context' | 'added' | 'removed',
    side: 'before' | 'after',
  ) {
    const divider = side === 'after' && 'border-s border-border';
    if (!line)
      return (
        <td
          colSpan={3}
          className={cx(codeCellPadding, 'bg-muted/25 text-center text-muted-foreground', divider)}
        >
          <span className="sr-only">此侧无对应行</span>
          <span aria-hidden="true">—</span>
        </td>
      );
    const tone =
      kind === 'added' ? 'bg-success/10' : kind === 'removed' ? 'bg-destructive/10' : undefined;
    return (
      <>
        <td
          className={cx(
            codeCellPadding,
            'w-12 text-right text-muted-foreground tabular-nums',
            tone,
            divider,
          )}
        >
          {line.lineNumber}
        </td>
        <td className={cx(codeCellPadding, 'w-8 text-center', tone)}>
          <LineMark kind={kind} />
        </td>
        <td className={cx(codeCellPadding, tone)}>
          <code className={codeClass}>{lineText(line.text, other?.text, kind)}</code>
        </td>
      </>
    );
  }

  function renderRow(row: DiffRow) {
    if (activeView === 'inline')
      return row.kind === 'context' ? (
        inlineLine(row, 'context')
      ) : (
        <Fragment key={row.id}>
          {inlineLine(row, 'removed')}
          {inlineLine(row, 'added')}
        </Fragment>
      );
    return (
      <tr key={row.id}>
        {splitSide(row.before, row.after, row.kind === 'context' ? 'context' : 'removed', 'before')}
        {splitSide(row.after, row.before, row.kind === 'context' ? 'context' : 'added', 'after')}
      </tr>
    );
  }

  return (
    <section
      aria-label={filename}
      data-slot="diff-viewer"
      data-view={activeView}
      className={cx(
        'min-w-0 overflow-hidden rounded-[var(--rui-radius-surface)] font-sans text-sm text-foreground',
        panelSurfaceClassName,
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-[var(--rui-content-gap-sm)] border-b border-border bg-muted/25 px-[var(--rui-content-padding)] py-[var(--rui-cell-padding-y)]">
        <div className="flex min-w-0 items-center gap-2">
          <FileDiff aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          <h3 className="min-w-0 truncate font-medium" title={filename}>
            {filename}
          </h3>
          {available && (
            <p
              aria-label={`新增 ${additions} 行，删除 ${removals} 行`}
              className="flex shrink-0 gap-1.5 font-mono text-xs tabular-nums"
            >
              <span className="rounded-sm bg-success/10 px-1.5 py-0.5 text-success">
                +{additions}
              </span>
              <span className="rounded-sm bg-destructive/10 px-1.5 py-0.5 text-destructive">
                −{removals}
              </span>
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-[var(--rui-content-gap-sm)]">
          <div role="group" aria-label="差异布局" className="flex gap-1">
            <Button
              variant={activeView === 'inline' ? 'secondary' : 'ghost'}
              size="sm"
              aria-pressed={activeView === 'inline'}
              disabled={!available}
              onClick={() => changeView('inline')}
            >
              <Code2 aria-hidden="true" />
              单列视图
            </Button>
            <Button
              variant={activeView === 'split' ? 'secondary' : 'ghost'}
              size="sm"
              aria-pressed={activeView === 'split'}
              disabled={!available}
              onClick={() => changeView('split')}
            >
              并排视图
            </Button>
          </div>
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={wrap}
            disabled={!available}
            onClick={() => setWrap((value) => !value)}
          >
            <WrapText aria-hidden="true" />
            自动换行
          </Button>
        </div>
      </header>
      {error ? (
        <div
          role="alert"
          className="space-y-[var(--rui-content-gap-sm)] rounded-lg border border-border p-[var(--rui-content-padding)]"
        >
          <p className="text-destructive">{error}</p>
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              重新加载差异
            </Button>
          )}
        </div>
      ) : binary ? (
        <p className="rounded-lg border border-border p-[var(--rui-content-padding)] text-muted-foreground">
          二进制文件：不提供文本差异预览。
        </p>
      ) : !visibleHunks.length ? (
        <p className="p-[var(--rui-content-padding)] text-muted-foreground">{emptyMessage}</p>
      ) : (
        <div
          role="region"
          aria-label={`${filename}差异内容`}
          tabIndex={0}
          className="max-h-96 overflow-auto focus-visible:outline-[length:var(--rui-focus-width)] focus-visible:-outline-offset-[var(--rui-focus-width)] focus-visible:outline-ring"
        >
          <table className={cx('w-full border-collapse text-left text-xs', wrap && 'table-fixed')}>
            <caption className="sr-only">
              {activeView === 'inline' ? '单列差异' : '并排差异'}：{beforeLabel}与{afterLabel}
            </caption>
            <colgroup>
              {activeView === 'inline' ? (
                <>
                  <col className="w-12" />
                  <col className="w-12" />
                  <col className="w-8" />
                  <col />
                </>
              ) : (
                <>
                  <col className="w-12" />
                  <col className="w-8" />
                  <col />
                  <col className="w-12" />
                  <col className="w-8" />
                  <col />
                </>
              )}
            </colgroup>
            <thead className="sticky top-0 z-[var(--rui-z-sticky)] bg-muted text-muted-foreground">
              <tr>
                {activeView === 'inline' ? (
                  <>
                    <th scope="col" className={cx(cellPadding, 'w-12')}>
                      旧行
                    </th>
                    <th scope="col" className={cx(cellPadding, 'w-12')}>
                      新行
                    </th>
                    <th scope="col" className={cx(cellPadding, 'w-8')}>
                      <span className="sr-only">变更类型</span>
                    </th>
                    <th scope="col" className={cellPadding}>
                      内容
                    </th>
                  </>
                ) : (
                  <>
                    <th scope="colgroup" colSpan={3} className={cellPadding}>
                      {beforeLabel}
                    </th>
                    <th
                      scope="colgroup"
                      colSpan={3}
                      className={cx(cellPadding, 'border-s border-border')}
                    >
                      {afterLabel}
                    </th>
                  </>
                )}
              </tr>
            </thead>
            {visibleHunks.map((hunk) => (
              <tbody key={hunk.id} className="font-mono leading-[var(--rui-line-interface)]">
                <tr className="border-y border-border bg-muted/30">
                  <th
                    scope="rowgroup"
                    colSpan={columns}
                    className={cx(codeCellPadding, 'font-normal text-muted-foreground')}
                  >
                    <code>{hunk.header}</code>
                  </th>
                </tr>
                {foldContext(hunk.rows, context).map((row) => {
                  if (row.kind !== 'fold') return renderRow(row);
                  const id = `${hunk.id}/${row.id}`;
                  const open = expanded.has(id);
                  return (
                    <Fragment key={`context:${row.id}`}>
                      <tr className="border-y border-border bg-muted/30">
                        <td colSpan={columns} className="px-[var(--rui-cell-padding-x)]">
                          <Button
                            type="button"
                            size="xs"
                            variant="ghost"
                            aria-expanded={open}
                            onClick={() => {
                              setExpanded((previous) => {
                                const next = new Set(previous);
                                if (next.has(id)) next.delete(id);
                                else next.add(id);
                                return next;
                              });
                            }}
                          >
                            <MoreHorizontal aria-hidden="true" />
                            {open ? '收起' : '展开'} {row.rows.length} 行上下文
                          </Button>
                        </td>
                      </tr>
                      {open && row.rows.map(renderRow)}
                    </Fragment>
                  );
                })}
              </tbody>
            ))}
          </table>
        </div>
      )}
    </section>
  );
}
