import { useEffect, useId, useRef, useState } from 'react';
import { Check, CornerDownRight, MessageSquare } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  SelectInput,
  Separator,
  Textarea,
} from '@ringkits/ui/basic';
import {
  decisions,
  libraries,
  type Change,
  type EventInput,
  type ItemState,
  type ReviewItem,
  type ReviewLibrary,
} from './model';

type Draft = { id: string; text: string; source?: ReviewLibrary; replyTo?: string };
const blank = (): Draft => ({ id: crypto.randomUUID(), text: '' });
const options = decisions.map((value) => ({ value, label: value }));
const scopes = [
  { value: 'ring', label: 'Ring UI' },
  ...Object.entries(libraries).map(([value, label]) => ({ value, label })),
];
const when = new Intl.DateTimeFormat('zh-CN', {
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function loadDraft(key: string): Draft {
  try {
    const value: Draft = JSON.parse(localStorage.getItem(key) || 'null');
    if (
      value &&
      typeof value.text === 'string' &&
      typeof value.id === 'string' &&
      (value.source === undefined || scopes.some((scope) => scope.value === value.source))
    )
      return value;
  } catch {
    /* Drafts also work in memory. */
  }
  return blank();
}

export function ReviewNotes({
  id,
  item,
  variants,
  archived = false,
  ready,
  library,
  save,
}: {
  id: string;
  item: ItemState;
  variants?: ReviewItem[];
  archived?: boolean;
  ready: boolean;
  library: ReviewLibrary;
  save: (event: EventInput) => Promise<void>;
}) {
  const storageKey = 'ring-ui.review.draft.' + id;
  const [draft, setDraft] = useState<Draft>(() => loadDraft(storageKey));
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const heading = useId();
  useEffect(() => {
    if (draft.replyTo) {
      input.current?.focus();
      input.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [draft.replyTo]);
  const source = draft.source ?? library;
  function edit(patch: Partial<Draft>) {
    const next = { ...draft, ...patch, id: crypto.randomUUID() };
    if (patch.text !== undefined && !next.replyTo) next.source = next.text ? source : undefined;
    setDraft(next);
    try {
      if (next.text || next.replyTo) localStorage.setItem(storageKey, JSON.stringify(next));
      else localStorage.removeItem(storageKey);
    } catch {
      /* Memory draft remains available. */
    }
    setFeedback('');
  }
  async function commit(change: Change, eventId: string = crypto.randomUUID(), clearDraft = false) {
    if (busy) return;
    setBusy(true);
    setFeedback('');
    setFailed(false);
    try {
      await save({ ...change, component: id, id: eventId });
      if (clearDraft) {
        // A submission can finish after the user navigates to another component or tab.
        try {
          if (loadDraft(storageKey).id === eventId) localStorage.removeItem(storageKey);
        } catch {
          /* storage disabled */
        }
        setDraft((current) => (current.id === eventId ? blank() : current));
      }
      setFeedback('已保存到本机');
    } catch (error) {
      setFailed(true);
      setFeedback(
        error instanceof Error && error.message !== 'Failed to fetch'
          ? error.message
          : '连接中断，请重试保存。',
      );
    } finally {
      setBusy(false);
    }
  }
  function submit() {
    if (!draft.text.trim() || !ready || busy) return;
    const change: Change = draft.replyTo
      ? { kind: 'reply', note: draft.replyTo, text: draft.text }
      : {
          kind: 'note',
          text: draft.text,
          ...(source !== 'ring' ? { source } : {}),
        };
    void commit(change, draft.id, true);
  }
  function startReply(note: string) {
    edit({ replyTo: note });
  }
  const original = item.notes.find((note) => note.id === draft.replyTo);
  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border">
        <CardTitle id={heading} className="flex items-center gap-2 text-base">
          <MessageSquare className="size-4" aria-hidden="true" />
          评审备注
        </CardTitle>
        {!archived && (
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            我们的取舍
            <SelectInput
              aria-label="我们的取舍"
              disabled={!ready || busy}
              value={item.decision}
              options={options}
              onValueChange={(decision) => void commit({ kind: 'decision', decision })}
            />
          </label>
        )}
      </CardHeader>
      <CardContent className="grid gap-4">
        {(!archived || original) && (
          <form
            className="grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            {original && (
              <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                <CornerDownRight className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">回复「{original.text}」</span>
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={() => edit({ replyTo: undefined })}
                >
                  取消回复
                </Button>
              </div>
            )}
            <Textarea
              ref={input}
              aria-label={original ? '回复内容' : '组件备注'}
              placeholder="写下你发现的问题，或这个组件会用在哪里…"
              value={draft.text}
              maxLength={16000}
              onChange={(e) => edit({ text: e.target.value })}
              onKeyDown={(e) => {
                if (
                  e.key === 'Enter' &&
                  (e.metaKey || e.ctrlKey) &&
                  !e.nativeEvent.isComposing &&
                  e.keyCode !== 229
                ) {
                  e.preventDefault();
                  submit();
                }
              }}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              {!original && (
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  备注对象
                  <SelectInput
                    aria-label="备注对象"
                    value={source}
                    options={scopes}
                    onValueChange={(v) => edit({ source: v as Draft['source'] })}
                  />
                </label>
              )}
              <span
                className="ml-auto text-xs text-muted-foreground"
                role={failed ? 'alert' : 'status'}
              >
                {busy ? '正在保存…' : feedback}
              </span>
              <Button type="submit" size="sm" disabled={!ready || busy || !draft.text.trim()}>
                {original ? '提交回复' : '保存备注'}
              </Button>
            </div>
          </form>
        )}
        {archived && !original && feedback && (
          <span className="text-sm text-muted-foreground" role={failed ? 'alert' : 'status'}>
            {feedback}
          </span>
        )}
        {item.notes.length > 0 && (
          <>
            <Separator />
            <ol className="divide-y divide-border" aria-label="备注记录">
              {[...item.notes].reverse().map((note) => (
                <li key={note.id} className="grid gap-2 py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="outline" size="xs">
                      {note.source ? libraries[note.source] : 'Ring UI'}
                    </Badge>
                    {note.variant && (
                      <Badge variant="secondary" size="xs">
                        {variants?.find((variant) => variant.id === note.variant)?.name ?? note.variant}
                      </Badge>
                    )}
                    <time dateTime={note.time}>{when.format(new Date(note.time))}</time>
                    <span className="ml-auto inline-flex items-center gap-1">
                      <Badge variant={note.resolved ? 'secondary' : 'outline'} size="xs">
                        {note.resolved && <Check className="size-3" aria-hidden="true" />}
                        {note.resolved ? '已处理' : '待处理'}
                      </Badge>
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm">{note.text}</p>
                  {note.replies.map((reply) => (
                    <div key={reply.id} className="border-l border-border pl-3">
                      <div className="flex gap-2 text-xs text-muted-foreground">
                        <strong>{reply.author === 'codex' ? 'Codex' : '你'}</strong>
                        <time dateTime={reply.time}>{when.format(new Date(reply.time))}</time>
                      </div>
                      <p className="whitespace-pre-wrap break-words text-sm">{reply.text}</p>
                    </div>
                  ))}
                  <div className="flex gap-1">
                    <Button
                      size="xs"
                      variant="ghost"
                      disabled={busy}
                      onClick={() => startReply(note.id)}
                    >
                      回复
                    </Button>
                    <Button
                      size="xs"
                      variant="ghost"
                      disabled={!ready || busy}
                      onClick={() =>
                        void commit({ kind: note.resolved ? 'reopen' : 'resolve', note: note.id })
                      }
                    >
                      {note.resolved ? '重新打开' : '标为已处理'}
                    </Button>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
      </CardContent>
    </Card>
  );
}
