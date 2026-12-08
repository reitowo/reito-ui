import { randomUUID } from 'node:crypto';
import { reviewStore } from '../apps/lab/site/review-store.ts';

const store = reviewStore();
const [action = 'list', id, ...words] = process.argv.slice(2);
if (action === '--help' || action === 'help') {
  console.log(
    'npm run review:notes -- list | state | reply <备注ID> <回复> | resolve <备注ID> | reopen <备注ID>\n本机数据目录 ' +
      store.directory,
  );
} else {
  try {
    const state = await store.read();
    const notes = Object.entries(state).flatMap(([component, item]) =>
      item.notes.map((note) => ({ component, decision: item.decision, ...note })),
    );
    if (action === 'state') console.log(JSON.stringify(state, null, 2));
    else if (action === 'list')
      console.log(
        JSON.stringify(
          notes.filter((note) => !note.resolved),
          null,
          2,
        ),
      );
    else if (action === 'reply' || action === 'resolve' || action === 'reopen') {
      const note = notes.find((item) => item.id === id);
      if (!note) throw new Error('找不到这条备注。');
      const common = { id: randomUUID(), component: note.component, note: note.id };
      await store.append(
        action === 'reply'
          ? { ...common, kind: action, text: words.join(' ') }
          : { ...common, kind: action },
        'codex',
      );
      console.log('已保存。');
    } else throw new Error('使用 --help 查看评审命令。');
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
