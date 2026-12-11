import { expect, test, type Page } from '@playwright/test';

const storybook = process.env.RING_STORYBOOK_URL ?? 'http://127.0.0.1:6007';
function story(page: Page, id: string) {
  return page.goto(`${storybook}/iframe.html?id=${id}&viewMode=story&globals=theme:dark;density:compact`);
}

test('wrapped code preserves original line boundaries and only marks requested source lines', async ({ page }) => {
  await page.setViewportSize({ width: 340, height: 560 });
  await story(page, 'content-codeblock--marked-lines');
  const view = page.locator('[data-slot="code-block"]');
  await expect(view.locator('[data-highlight=true]')).toHaveCount(2);
  await expect(view.locator('.rui-code-line-number')).toHaveCount(4);
  expect(await view.locator('code').textContent()).toBe('const exact = "非常长的配置描述，在窄容器中仍可直接阅读";\r\n/* 跨行\r\n   注释 */\r\nexport { exact };\r\n');
  const pre = view.locator('pre');
  expect(await pre.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
});

test('Markdown resolves references safely and preserves fence filenames and highlighted lines', async ({ page }) => {
  await story(page, 'content-markdowncontent--references-and-fences');
  const content = page.locator('[data-slot="markdown-content"]');
  await expect(content.getByRole('link', { name: '1' })).toHaveAttribute('href', 'https://spec.commonmark.org/');
  await expect(content.getByText('错误来源')).not.toHaveAttribute('href');
  await expect(content.getByText('workspace.ts')).toBeVisible();
  await expect(content.locator('[data-highlight=true]')).toContainText('density = 0.63');
});

test('settings footer resets a narrow group and retains the switch name', async ({ page }) => {
  await story(page, '复杂-settingssection-设置分组--section-footer');
  const setting = page.getByRole('switch', { name: '桌面提醒' });
  await setting.click();
  await expect(setting).toBeChecked();
  await page.getByRole('button', { name: '恢复默认' }).click();
  await expect(setting).not.toBeChecked();
});

test('activity timeline separates overlapping intervals and selects in time order', async ({ page }) => {
  await story(page, 'complex-activity-timeline--default');
  const timeline = page.getByRole('region', { name: '本地构建轨迹' });
  const typecheck = timeline.getByRole('button', { name: /^类型检查/ });
  const screenshots = timeline.getByRole('button', { name: /^截图比对/ });
  await expect(screenshots).toBeVisible();
  expect((await screenshots.boundingBox())!.y).toBeGreaterThan((await typecheck.boundingBox())!.y);
  await timeline.getByRole('button', { pressed: true }).press('End');
  await page.keyboard.press('Enter');
  await expect(timeline.getByRole('button', { name: /^生成归档/ })).toHaveAttribute('aria-pressed', 'true');
});

test('local toast stack expands and its action closes the selected notification', async ({ page }) => {
  await story(page, '基础-toast--positioned-stack');
  await page.getByRole('button', { name: '加入两条通知' }).click();
  const viewport = page.getByRole('region', { name: '通知' });
  await expect(viewport).toHaveAttribute('data-position', 'top-center');
  await expect(viewport.getByText('报告已保存')).toBeVisible();
  await viewport.getByText('报告已保存').hover();
  await expect(viewport.getByText('导出已经开始')).toBeVisible();
  await viewport.getByRole('button', { name: '撤销保存' }).click();
  await expect(viewport.getByText('本地保存已撤销')).toBeVisible();
  await expect(viewport.getByText('报告已保存')).toBeHidden();
});

test('org chart node actions leave selection unchanged and details follow selection', async ({ page }) => {
  await story(page, '复杂-organizationchart-组织结构图--node-actions');
  const details = page.locator('[data-slot="organization-chart-details"]');
  const original = await details.textContent();
  await page.getByRole('button', { name: '查看职责' }).click();
  await expect(page.getByText('已查看工程职责')).toBeVisible();
  await expect(details).toHaveText(original!);
  const item = page.getByRole('treeitem', { name: /工程实现/ });
  await item.press('Enter');
  await expect(details).toContainText('工程实现');
});

test('diff folds long context and keeps per-line emphasis when changing view', async ({ page }) => {
  await story(page, '复杂-diffviewer-差异查看--folded-context');
  const viewer = page.locator('[data-slot="diff-viewer"]');
  await expect(viewer.locator('[data-slot="diff-highlight"]')).toHaveText(['5', '63']);
  await viewer.getByRole('button', { name: '展开 7 行上下文' }).click();
  await expect(viewer.getByText('// 未修改的第 8 行')).toBeVisible();
  await viewer.getByRole('button', { name: '并排视图' }).click();
  await expect(viewer).toHaveAttribute('data-view', 'split');
  await expect(viewer.locator('[data-slot="diff-highlight"]')).toHaveText(['5', '63']);
});

test('xterm renders ANSI output and returns keyboard input to the host transport', async ({ page }) => {
  // Exercise ANSI colors through the DOM fallback on hosts with and without a GPU.
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, attributes?: unknown) {
        if (type === 'webgl2') return null;
        return Reflect.apply(getContext, this, [type, attributes]);
      },
    });
  });
  await story(page, '复杂-terminalprompt-命令交互--tty-session');
  const terminal = page.getByRole('region', { name: '本地终端 · zsh' });
  await expect(terminal.locator('.xterm-rows')).toContainText('tokens:audit');
  await expect(terminal.locator('.xterm-fg-2').first()).toContainText('✓');
  await terminal.locator('.xterm-helper-textarea').focus();
  await page.keyboard.type('help');
  await page.keyboard.press('Enter');
  await expect(terminal.locator('.xterm-rows')).toContainText('显示可用示例命令');
});

test('kanban enforces column capacity through the keyboard move path', async ({ page }) => {
  await story(page, '复杂-kanban-看板--at-capacity');
  const card = page.getByRole('button', { name: '移动 检查发布配置' });
  await card.press('Alt+ArrowRight');
  await expect(page.getByRole('alert')).toHaveText('发布中已达到 1 张卡片的上限');
  await expect(page.getByRole('region', { name: '待开始' }).getByRole('button', { name: '移动 检查发布配置' })).toBeVisible();
});

test('scheduler uses the host locale, views and event content', async ({ page }) => {
  await story(page, '复杂-scheduler-排程--custom-grid');
  const calendar = page.getByRole('region', { name: 'Delivery calendar' });
  await expect(calendar.getByRole('button', { name: 'Day', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(calendar.getByRole('button', { name: 'Month', exact: true })).toHaveCount(0);
  await expect(calendar.locator('[data-slot="custom-calendar-event"]').filter({ hasText: '工作区评审' })).toBeVisible();
  await calendar.getByRole('button', { name: 'Week', exact: true }).click();
  await expect(calendar.getByRole('button', { name: 'Week', exact: true })).toHaveAttribute('aria-pressed', 'true');
});
