import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import catalog from '../apps/lab/src/site/additional/catalog.json' with { type: 'json' };
import manifest from '../apps/lab/src/catalog-manifest.json' with { type: 'json' };

const root = fileURLToPath(new URL('../', import.meta.url));

test('unified component directory and component page support dev-only comparison, notes, and CLI replies', async ({
  page,
}, testInfo) => {
  test.setTimeout(100_000);
  const directory = testInfo.outputPath('review-events');
  const previous = process.env.RING_UI_REVIEW_DIR;
  const previousPreviews = process.env.RING_UI_AFFECT_PREVIEWS;
  const previews = testInfo.outputPath('private-previews');
  const id = crypto.randomUUID();
  const pages = path.join(previews, 'versions', id, 'pages');
  await mkdir(pages, { recursive: true });
  await writeFile(path.join(previews, 'current.json'), JSON.stringify({ id }));
  const fixture = `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
    <form hidden><button type="submit">增加数量</button><output aria-label="数量">0</output></form>
    <script>
      const form = document.querySelector('form');
      const counter = document.querySelector('output');
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        counter.value = String(Number(counter.value) + 1);
      });
      form.hidden = false;
    </script></html>`;
  await Promise.all(
    ['button', 'icon-button'].map((slug) => writeFile(path.join(pages, slug + '.html'), fixture)),
  );
  process.env.RING_UI_REVIEW_DIR = directory;
  process.env.RING_UI_AFFECT_PREVIEWS = previews;
  const server = await createServer({
    root: path.join(root, 'apps/lab'),
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, open: false },
  });
  try {
    await server.listen();
    const address = server.httpServer!.address();
    if (!address || typeof address === 'string') throw new Error('Missing local port');
    const origin = 'http://127.0.0.1:' + address.port;
    const cli = (...args: string[]) =>
      execFileSync(
        process.execPath,
        [
          '--experimental-strip-types',
          '--no-warnings=ExperimentalWarning',
          'scripts/review-notes.ts',
          ...args,
        ],
        { cwd: root, encoding: 'utf8', env: { ...process.env, RING_UI_REVIEW_DIR: directory } },
      ).trim();

    await page.goto(origin + '/docs/components');
    await expect(page.getByRole('link', { name: '组件评审', exact: true })).toHaveCount(0);
    await expect(page.locator('.docs-component-card')).toHaveCount(manifest.entries.length);
    await page.locator('.docs-component-card[data-component=button] .docs-component-link').click();
    await expect(page).toHaveURL(/\/docs\/components\/button$/);

    const comparison = page.getByRole('region', { name: '跨库对照', exact: true });
    await expect(comparison).toBeVisible();
    const usage = comparison.getByRole('combobox', { name: '组件用法' });
    async function choose(name: string) {
      await usage.click();
      await page.getByRole('option', { name, exact: true }).click();
    }

    const tabs = comparison.getByRole('tablist', { name: '对照组件库' });
    const tab = (name: string) => tabs.getByRole('tab', { name, exact: true });
    const frame = comparison.frameLocator('iframe[title^="AffectUI 交互预览"]');
    await expect(tabs.getByRole('tab')).toHaveText([
      'Ring UI',
      'AffectUI',
      'Base UI',
      'Nuxt UI',
      'PrimeReact',
      'PrimeVue',
    ]);
    const visibleLibraries = comparison.locator('[data-comparison-library]:visible');
    await expect(visibleLibraries).toHaveCount(1);
    await page.route('https://base-ui.com/**', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<h1>Button</h1>' }),
    );
    await tab('Ring UI').focus();
    await page.keyboard.press('ArrowRight');
    await expect(tab('AffectUI')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(tab('AffectUI')).toHaveAttribute('aria-selected', 'true');
    await frame.getByRole('button', { name: '增加数量' }).press('Enter');
    await expect(frame.getByLabel('数量')).toHaveText('1');
    await tab('Base UI').click();
    await expect(comparison.getByRole('link', { name: '打开 Base UI 官方文档' })).toHaveAttribute(
      'href',
      /base-ui\.com\/react\/components\/button/,
    );
    await expect(visibleLibraries).toHaveCount(1);
    await tab('AffectUI').click();
    await expect(frame.getByLabel('数量')).toHaveText('1');

    const notesSection = page.getByRole('region', { name: '评审与备注' });
    await expect(notesSection.getByRole('combobox', { name: '备注对象' })).toContainText('AffectUI');
    await notesSection.getByRole('textbox', { name: '组件备注' }).fill('图标按钮的焦点在深色界面太弱。');
    await tab('Ring UI').click();
    await expect(notesSection.getByRole('combobox', { name: '备注对象' })).toContainText('AffectUI');
    await tab('AffectUI').click();
    await choose('图标按钮');
    await expect(page).toHaveURL(/\/docs\/components\/button$/);
    await expect(tab('AffectUI')).toHaveAttribute('aria-selected', 'true');
    await expect(frame.getByLabel('数量')).toHaveText('0');
    await page.reload();
    await expect(tab('AffectUI')).toHaveAttribute('aria-selected', 'true');
    await expect(notesSection.getByRole('textbox', { name: '组件备注' })).toHaveValue('');
    await choose('文字按钮');
    await expect(notesSection.getByRole('textbox', { name: '组件备注' })).toHaveValue(
      '图标按钮的焦点在深色界面太弱。',
    );
    await notesSection.getByRole('combobox', { name: '我们的取舍' }).click();
    await page.getByRole('option', { name: '想要', exact: true }).click();
    await notesSection.getByRole('button', { name: '保存备注' }).click();
    await expect(notesSection.getByRole('list', { name: '备注记录' })).toContainText('图标按钮的焦点');

    const notes = JSON.parse(cli('list'));
    expect(notes).toHaveLength(1);
    expect(notes[0]).toMatchObject({
      component: 'button',
      decision: '想要',
      resolved: false,
      source: 'affect',
    });
    cli('reply', notes[0].id, '已核对深色主题的键盘焦点。');
    await expect(notesSection.getByText('已核对深色主题的键盘焦点。')).toBeVisible({ timeout: 12_000 });
    await page.reload();
    await expect(notesSection.getByRole('list', { name: '备注记录' })).toContainText('Codex');
    await notesSection.getByRole('button', { name: '标为已处理' }).click();
    await expect(notesSection.getByRole('button', { name: '重新打开' })).toBeVisible();
    expect(JSON.parse(cli('list'))).toEqual([]);
    await notesSection.getByRole('button', { name: '重新打开' }).click();
    await expect(notesSection.getByRole('button', { name: '标为已处理' })).toBeVisible();
    const [reopened] = JSON.parse(cli('list'));
    expect(reopened.replies).toHaveLength(1);

    // Directory status filter & card badges reflect saved review state.
    await page.goto(origin + '/docs/components');
    const buttonCard = page.locator('.docs-component-card[data-component=button]');
    await expect(buttonCard.getByTitle('想要')).toBeVisible();
    await expect(buttonCard.getByTitle('1 条待处理备注')).toBeVisible();
    await page.getByRole('combobox', { name: '评审状态筛选' }).click();
    await page.getByRole('option', { name: '有待处理备注' }).click();
    await expect(page.locator('.docs-component-card')).toHaveCount(1);

    const event = {
      kind: 'note',
      component: 'checkbox',
      id: crypto.randomUUID(),
      text: '并发提交同一备注',
    };
    const send = () =>
      page.request.post(origin + '/__component-review', {
        headers: { Origin: origin },
        data: event,
      });
    const results = await Promise.all([send(), send()]);
    expect(results.map((result) => result.status())).toEqual([200, 200]);
    expect(JSON.parse(cli('state')).checkbox.notes).toHaveLength(1);

    const archived = {
      id: crypto.randomUUID(),
      kind: 'note',
      component: 'composer',
      text: '历史输入框备注',
      author: 'user',
      time: '2025-01-01T00:00:00Z',
    };
    await writeFile(path.join(directory, archived.id + '.json'), JSON.stringify(archived));
    await page.reload();
    await page.getByRole('button', { name: '归档备注' }).click({ timeout: 15_000 });
    const archive = page.getByRole('dialog', { name: '归档备注' });
    await expect(archive).toContainText('历史输入框备注');
    await archive.getByRole('button', { name: '回复', exact: true }).click();
    await archive.getByRole('textbox', { name: '回复内容' }).fill('迁移后仍可查阅');
    await archive.getByRole('button', { name: '提交回复' }).click();
    await expect(archive.getByRole('list', { name: '备注记录' })).toContainText('迁移后仍可查阅');
    await archive.getByRole('button', { name: '标为已处理' }).click();
    await expect(archive.getByRole('button', { name: '重新打开' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(archive).toBeHidden();

    // Missing AffectUI preview shows retry and security headers still reject cross-site requests.
    await page.goto(origin + '/docs/components/checkbox');
    await tab('AffectUI').click();
    await expect(comparison.getByText('本机尚未下载这个 AffectUI 示例。')).toBeVisible();
    await writeFile(path.join(pages, 'checkbox.html'), fixture);
    await comparison.getByRole('button', { name: '重新载入' }).click();
    await expect(frame.getByLabel('数量', { exact: true })).toHaveText('0');
    expect(
      (
        await page.request.get(origin + '/__component-review/affect/icon-button', {
          headers: { 'Sec-Fetch-Site': 'cross-site' },
        })
      ).status(),
    ).toBe(403);
    expect(
      (
        await page.request.get(origin + '/__component-review/affect/icon-button', {
          headers: { Origin: 'null' },
        })
      ).status(),
    ).toBe(403);
  } finally {
    await server.close();
    if (previous === undefined) delete process.env.RING_UI_REVIEW_DIR;
    else process.env.RING_UI_REVIEW_DIR = previous;
    if (previousPreviews === undefined) delete process.env.RING_UI_AFFECT_PREVIEWS;
    else process.env.RING_UI_AFFECT_PREVIEWS = previousPreviews;
  }
});

test('additional catalog stays aligned with maintained components', () => {
  const manifestIds = new Set(manifest.entries.map((entry) => entry.id));
  const additionalIds = new Set(catalog.map((entry) => entry.id));
  expect([...additionalIds].filter((id) => !manifestIds.has(id))).toEqual([]);
  expect([...manifestIds].filter((id) => !additionalIds.has(id))).toEqual([]);
});

test('historical variant notes keep their original usage and accept replies against the family', async ({}, testInfo) => {
  const { reviewStore } = await import('../apps/lab/site/review-store.ts');
  const directory = testInfo.outputPath('old-review-events');
  await mkdir(directory, { recursive: true });
  const note = {
    id: crypto.randomUUID(),
    component: 'async-tree-view',
    kind: 'note',
    text: '按需展开',
    time: '2026-01-01T00:00:00Z',
    author: 'user',
  };
  const archived = { ...note, id: crypto.randomUUID(), component: 'composer', text: '草稿上下文' };
  const split = { ...note, id: crypto.randomUUID(), component: 'split-button', text: '菜单操作' };
  for (const event of [note, archived, split])
    await writeFile(path.join(directory, event.id + '.json'), JSON.stringify(event));
  const store = reviewStore(directory);
  await store.append(
    { id: crypto.randomUUID(), component: 'tree', kind: 'reply', note: note.id, text: '已核对' },
    'codex',
  );
  await store.append(
    {
      id: crypto.randomUUID(),
      component: 'composer',
      kind: 'reply',
      note: archived.id,
      text: '记录保留',
    },
    'codex',
  );
  const state = await store.read();
  expect(state.tree.notes).toHaveLength(1);
  expect(state.tree.notes[0]).toMatchObject({
    id: note.id,
    variant: 'async-tree-view',
    replies: [{ text: '已核对' }],
  });
  expect(state.composer.notes[0]).toMatchObject({
    id: archived.id,
    replies: [{ text: '记录保留' }],
  });
  expect(state['async-tree-view']).toBeUndefined();
  expect(state['button-group'].notes[0]).toMatchObject({ id: split.id, variant: 'split-button' });
  expect(state['split-button']).toBeUndefined();
});
