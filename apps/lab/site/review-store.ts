import { randomUUID } from 'node:crypto';
import { link, mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import catalog from '../src/site/additional/catalog.json' with { type: 'json' };
import {
  decisions,
  libraries,
  type EventInput,
  type ReviewItem,
  type ReviewNote,
  type ReviewState,
} from '../src/site/additional/model.ts';

const localDirectory = fileURLToPath(new URL('../../../.dev/component-review', import.meta.url));
const known = new Set(catalog.map((entry) => entry.id));
const families = new Map<string, string>();
for (const entry of catalog as ReviewItem[]) {
  for (const id of entry.formerIds ?? []) families.set(id, entry.id);
  for (const variant of entry.variants ?? []) families.set(variant.id, entry.id);
}
const familyId = (id: string) => families.get(id) ?? id;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
type Author = 'user' | 'codex';
type Stored = EventInput & { author: Author; time: string };
export type ReviewStore = ReturnType<typeof reviewStore>;
export class InvalidReview extends Error {}

function invalid(message: string): never {
  throw new InvalidReview(message);
}

function validated(input: EventInput): EventInput {
  if (
    !input ||
    typeof input !== 'object' ||
    !uuid.test(input.id) ||
    typeof input.component !== 'string'
  ) {
    return invalid('组件或备注标识无效。');
  }
  const { id, component, kind } = input;
  if (kind === 'decision' && decisions.includes(input.decision)) {
    return { id, component, kind, decision: input.decision };
  }
  if (kind === 'reply' || kind === 'resolve' || kind === 'reopen') {
    if (!uuid.test(input.note)) return invalid('找不到备注标识。');
    if (kind !== 'reply') return { id, component, kind, note: input.note };
  }
  if (kind === 'note' || kind === 'reply') {
    if (typeof input.text !== 'string' || !input.text.trim() || input.text.length > 16000) {
      return invalid('请填写 1 至 16000 个字符。');
    }
    const text = input.text.trim();
    if (kind === 'reply') return { id, component, kind, note: input.note, text };
    if (input.source !== undefined && !Object.hasOwn(libraries, input.source))
      return invalid('参照库无效。');
    return { id, component, kind, text, ...(input.source ? { source: input.source } : {}) };
  }
  return invalid('评审操作无效。');
}

function summarize(events: Stored[]): ReviewState {
  const state: ReviewState = {};
  const notes = new Map<string, ReviewNote>();
  for (const event of events) {
    const item = (state[familyId(event.component)] ??= { decision: '待讨论', notes: [] });
    if (event.kind === 'decision') item.decision = event.decision;
    if (event.kind === 'note') {
      const note: ReviewNote = {
        id: event.id,
        ...(families.has(event.component) ? { variant: event.component } : {}),
        text: event.text,
        time: event.time,
        ...(event.source ? { source: event.source } : {}),
        resolved: false,
        replies: [],
      };
      item.notes.push(note);
      notes.set(event.id, note);
    }
  }
  for (const event of events) {
    if (!('note' in event)) continue;
    const note = notes.get(event.note);
    if (!note) continue;
    if (event.kind === 'reply')
      note.replies.push({ id: event.id, author: event.author, text: event.text, time: event.time });
    else note.resolved = event.kind === 'resolve';
  }
  return state;
}

export function reviewStore(directory = process.env.RING_UI_REVIEW_DIR || localDirectory) {
  async function events(): Promise<Stored[]> {
    let names: string[];
    try {
      names = await readdir(directory);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw error;
    }
    // Publish only completed events. Separate immutable files let the page and CLI write concurrently.
    const eventNames = names.filter((n) => n.endsWith('.json') && uuid.test(n.slice(0, -5)));
    const items = await Promise.all(
      eventNames.map(
        async (n) => JSON.parse(await readFile(path.join(directory, n), 'utf8')) as Stored,
      ),
    );
    return items.sort((a, b) => a.time.localeCompare(b.time) || a.id.localeCompare(b.id));
  }
  return {
    directory,
    async read() {
      return summarize(await events());
    },
    async append(input: EventInput, author: Author) {
      const event = validated(input);
      const history = await events();
      const previous = history.find((e) => e.id === event.id);
      function match(prior: Stored) {
        const { time: _time, author: writer, ...content } = prior;
        if (writer !== author || JSON.stringify(validated(content)) !== JSON.stringify(event)) {
          invalid('此操作标识已用于其他备注。');
        }
      }
      if (previous) {
        match(previous);
        return;
      }
      // Archived components can still receive a reply on an existing review.
      if (!('note' in event) && !known.has(familyId(event.component))) {
        invalid('组件或备注标识无效。');
      }
      if (
        'note' in event &&
        !history.some(
          (e) =>
            e.kind === 'note' &&
            e.id === event.note &&
            familyId(e.component) === familyId(event.component),
        )
      ) {
        invalid('这条备注不存在于当前组件。');
      }
      const time = new Date(
        Math.max(Date.now(), history.length ? Date.parse(history[history.length - 1].time) + 1 : 0),
      ).toISOString();
      await mkdir(directory, { recursive: true });
      const temporary = path.join(directory, randomUUID() + '.tmp');
      const target = path.join(directory, event.id + '.json');
      try {
        await writeFile(temporary, JSON.stringify({ ...event, author, time }, null, 2) + '\n', {
          flag: 'wx',
        });
        try {
          await link(temporary, target);
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
          match(JSON.parse(await readFile(target, 'utf8')) as Stored);
        }
      } finally {
        await unlink(temporary).catch(() => {});
      }
    },
  };
}
