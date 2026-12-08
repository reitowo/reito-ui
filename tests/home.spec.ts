import { chooseThemeDensity, chooseThemeMode } from './theme-menu';
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');

test('homepage preview filters, updates state, switches code and opens tokens', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('从组件，到完整应用');
  await page.getByRole('button', { name: '完成组织文件与数据' }).click();
  await expect(page.getByRole('button', { name: '重新打开组织文件与数据' })).toBeVisible();
  await page.getByRole('textbox', { name: '筛选示例任务' }).fill('不存在');
  await expect(page.getByText('没有匹配的任务')).toBeVisible();
  await page.getByRole('tab', { name: '查看代码' }).click();
  await expect(page.locator('[data-slot="code-content"]').first()).toContainText('SearchBar');
  await page.getByRole('button', { name: '查看设计变量' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: '查看设计变量' })).toBeFocused();
});

test('component links open unified docs and the site brand returns home', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: '浏览组件', exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/components\/?$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('组件');
  await page.goto('/docs/components/button');
  await expect(page.getByTestId('site-component-preview')).toBeVisible();
  await page.getByRole('link', { name: 'Ring UI 首页', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('从组件，到完整应用');
});

test('homepage showcases working controls and canonical component links', async ({ page }) => {
  await page.goto('/');
  const showcase = page.getByRole('region', { name: '基础组件' });
  await expect(showcase.locator('[data-slot="panel"]')).toHaveCount(3);
  await showcase.getByRole('button', { name: '添加项目', exact: true }).click();
  await expect(showcase.getByRole('button', { name: '已添加', exact: true })).toBeVisible();
  await showcase.getByRole('button', { name: '已添加', exact: true }).click();
  await expect(showcase.getByRole('button', { name: '添加项目', exact: true })).toBeVisible();
  await expect(showcase.getByRole('table')).toContainText('组件清单');
  await showcase.getByRole('link', { name: 'Table', exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/components\/data-table$/);
});

for (const theme of ['dark', 'light'] as const) {
  test(`${theme}/comfortable: narrow showcase keeps controls and links usable`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await chooseThemeMode(page, theme);
    await chooseThemeDensity(page, 'comfortable');
    await expect(page.locator('html')).toHaveAttribute('data-density', '1');
    const showcase = page.getByRole('region', { name: '基础组件' });
    const sync = showcase.getByRole('switch', { name: '自动同步' });
    await sync.click();
    await expect(sync).not.toBeChecked();
    const viewport = page.locator('[data-site-scroll] > [data-overlay-viewport]');
    expect(await viewport.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    await showcase.getByRole('link', { name: '容器与区域' }).click();
    await expect(page).toHaveURL(/\/docs\/components\/composition$/);
  });
}

for (const theme of ['dark', 'light'])
  for (const width of [1440, 390]) {
    test(`${theme}/${width}: readable layout, theme persistence and accessible controls`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 30_000 });
      if ((await page.locator('html').getAttribute('data-theme')) !== theme)
        await chooseThemeMode(page, theme as 'dark' | 'light');
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 30_000 });
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(page.locator('html')).toHaveAttribute('data-density', 'compact');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.addScriptTag({ content: axe });
      const violations = await page.evaluate(async () =>
        (
          await (window as any).axe.run(document, {
            rules: { 'color-contrast': { enabled: true } },
          })
        ).violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => n.target) })),
      );
      expect(violations).toEqual([]);
      await page.screenshot({ path: `.logs/home-${theme}-${width}.png`, fullPage: true });
    });
  }
