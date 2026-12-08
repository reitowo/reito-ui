import { expect, test } from '@playwright/test';

test('desktop outline opens curated split-button example and tracks direct per-part API sections', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto('/docs/components/button-group');
  const outline = page.getByRole('navigation', { name: '本页目录', exact: true });
  const example = outline.getByRole('link', { name: '拆分按钮与下拉菜单', exact: true });
  await example.click();
  await expect(page).toHaveURL(/#example-split$/);
  await expect(example).toHaveAttribute('aria-current', 'location');

  const stage = page
    .getByRole('region', { name: '用法示例' })
    .locator('[data-example-preview="Split"]');
  await stage.getByRole('button', { name: '保存当前草稿', exact: true }).click();
  await expect(stage.getByRole('status')).toContainText('已执行主操作：保存（第 1 次）');

  const menuTrigger = stage.getByRole('button', { name: '更多保存操作', exact: true });
  await menuTrigger.click();
  await page.getByRole('menuitem', { name: /保存副本/ }).click();
  await expect(stage.getByRole('status')).toContainText('已选择：保存副本');

  await outline.getByRole('link', { name: 'API', exact: true }).click();
  await expect(page).toHaveURL(/#api$/);
  await expect(outline.getByRole('link', { name: 'API', exact: true })).toHaveAttribute(
    'aria-current',
    'location',
  );
  const api = page.getByRole('region', { name: 'API', exact: true });
  await expect(api.getByRole('heading', { name: 'ButtonGroup', exact: true })).toBeVisible();
  await expect(api.getByRole('heading', { name: 'ButtonGroupText', exact: true })).toBeVisible();
  await expect(
    api.getByRole('heading', { name: 'ButtonGroupSeparator', exact: true }),
  ).toBeVisible();
  const mode = api.getByRole('row', { name: /^mode / });
  await expect(mode).toContainText('"split"');
  await expect(api.getByRole('table', { name: '插槽', exact: true })).toBeVisible();
});

test('a direct example anchor runs Storybook args in place and follows the live theme', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('/docs/components/switch#example-playground');
  const stage = page
    .getByRole('region', { name: '用法示例' })
    .locator('[data-example-preview="Playground"]');
  const control = stage.getByRole('switch', { name: '自动保存' });
  await expect(control).not.toBeChecked();
  await control.press('Space');
  await expect(control).toBeChecked();
  await page.getByRole('button', { name: '主题', exact: true }).click();
  await page.getByRole('button', { name: '浅色', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(control).toBeChecked();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: '重置 参数调试', exact: true }).click();
  await expect(control).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('pilot pages verify Collapsible keyboard/source, SettingsSection zero auto-dialogs, and compact Input API types', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 950 });

  // 1. Collapsible pilot
  await page.goto('/docs/components/collapsible');
  const primary = page.getByTestId('site-component-preview');
  const fileTrigger = primary.getByRole('button', { name: '变更文件 3', exact: true });
  await expect(fileTrigger).toHaveAttribute('aria-expanded', 'false');
  await fileTrigger.focus();
  await page.keyboard.press('Enter');
  await expect(primary.getByText('tokens.json')).toBeVisible();
  await primary.getByRole('tab', { name: '源码', exact: true }).click();
  await expect(primary.locator('[data-slot="code-content"]')).toContainText('CollapsibleTrigger');
  await expect(primary.getByRole('button', { name: '复制代码' })).toBeVisible();
  await primary.getByRole('tab', { name: '预览', exact: true }).click();
  await expect(fileTrigger).toHaveAttribute('aria-expanded', 'true');
  await expect(primary.getByRole('button', { name: '自适应宽度' })).toHaveCount(0);
  const row = page.locator('[data-example-preview="RowTrigger"]');
  await row.getByRole('button', { name: /function buildTheme/ }).press('Space');
  await expect(row.locator('pre')).toContainText('return { density: 0.5 };');
  const api = page.getByRole('region', { name: 'API', exact: true });
  await expect(api.getByRole('heading', { name: 'Collapsible', exact: true })).toBeVisible();
  await expect(
    api.getByRole('heading', { name: 'CollapsibleTrigger', exact: true }),
  ).toBeVisible();
  await expect(
    api.getByRole('heading', { name: 'CollapsibleContent', exact: true }),
  ).toBeVisible();

  // 2. SettingsSection pilot (zero auto-opened dialogs)
  await page.goto('/docs/components/settings-section');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const dialogSection = page
    .getByRole('region', { name: '用法示例' })
    .locator('[data-example-preview="DialogTrigger"]');
  await dialogSection.scrollIntoViewIfNeeded();
  const trigger = dialogSection.getByRole('button', { name: '打开提醒设置', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: '提醒设置' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('switch', { name: '桌面通知' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(dialog.getByRole('switch', { name: '桌面通知' })).toBeChecked();
  await dialog.getByRole('switch', { name: '桌面通知' }).click();
  await dialog.getByRole('button', { name: '保存' }).click();
  await expect(dialogSection.getByRole('status')).toHaveText('已关闭桌面通知');
  const main = page.locator('.docs-main');
  await main.evaluate((node) => node.scrollTo(0, node.scrollHeight));
  expect(await page.evaluate(() => ({
    top: window.scrollY,
    overflow: document.documentElement.scrollHeight - window.innerHeight,
  }))).toEqual({ top: 0, overflow: 0 });

  // 3. Input smoke check (clean Ref type & no ReactNode children on void input)
  await page.goto('/docs/components/input');
  const inputApi = page.getByRole('region', { name: 'API', exact: true });
  await expect(inputApi.getByRole('row', { name: /^ref / })).toContainText('Ref<HTMLInputElement>');
  await expect(inputApi.getByRole('row', { name: /^children / })).toHaveCount(0);
});

const hasAdditionalDevAddon = !process.env.CI && !process.env.RING_TEST_BUILT;

test('DatePicker and ImageGallery mount reading examples without opening overlay states', async ({ page }) => {
  await page.setViewportSize({ width: 1303, height: 1100 });
  for (const [id, example, count] of [
    ['date-picker', 'CalendarMultiple', 7],
    ['image-gallery', 'ErrorState', 4],
  ] as const) {
    await page.goto(`/docs/components/${id}`);
    const examples = page.getByRole('region', { name: '用法示例' });
    await expect(examples.locator('[data-example-preview]')).toHaveCount(count);
    const stage = examples.locator(`[data-example-preview="${example}"]`);
    await stage.scrollIntoViewIfNeeded();
    await expect(stage.locator('.site-preview-content > :not(.site-preview-loading)').first()).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'API', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(1100);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  }
});

test('an isolated example holds the themed preview surface while the iframe loads', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('ring-theme', 'dark'));
  let release!: () => void;
  const waiting = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/example.html?*', async (route) => {
    await waiting;
    await route.continue();
  });
  try {
    await page.goto('/docs/components/dialog', { waitUntil: 'domcontentloaded' });
    const stage = page.locator('[data-example-preview]').first();
    const embed = stage.locator('.site-preview-embed');
    await stage.scrollIntoViewIfNeeded();
    await expect(embed).toHaveAttribute('aria-busy', 'true');
    await expect(embed.getByLabel('正在载入示例')).toBeVisible();
    await expect(embed.locator('iframe')).toHaveCSS('visibility', 'hidden');
    release();
    await expect(embed).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
    await expect(embed.locator('iframe').contentFrame().locator('html')).toHaveAttribute('data-theme', 'dark');
  } finally {
    release();
  }
});

test('the comparison switches the example and official API in one column', async ({ page }) => {
  test.skip(
    !hasAdditionalDevAddon,
    'Cross-library comparison addon is stripped from production builds.',
  );
  await page.route('https://**/*', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<h1>Official documentation</h1>',
    }),
  );
  await page.goto('/docs/components/button#component-comparison');
  const comparison = page.getByRole('region', { name: '跨库对照', exact: true });
  const visibleLibraries = comparison.locator('[data-comparison-library]:visible');
  await expect(visibleLibraries).toHaveCount(1);
  for (const library of ['Base UI', 'PrimeVue', 'Nuxt UI']) {
    await comparison.getByRole('tab', { name: library, exact: true }).click();
    await expect(visibleLibraries).toHaveCount(1);
    await expect(comparison.getByTitle(library + ' 官方页面')).toBeVisible();
    await comparison.getByRole('tab', { name: 'API', exact: true }).click();
    await expect(comparison.getByTitle(library + ' 官方 API')).toHaveAttribute(
      'src',
      library === 'Base UI' ? /#api-reference$/ : /#api$/,
    );
    await expect(comparison.getByTitle(library + ' 官方页面')).toBeHidden();
  }
  await comparison.getByRole('tab', { name: 'Ring UI', exact: true }).click();
  await comparison.getByRole('tab', { name: 'API', exact: true }).click();
  await expect(comparison.getByRole('row', { name: /^variant / })).toContainText('"outline"');
});
