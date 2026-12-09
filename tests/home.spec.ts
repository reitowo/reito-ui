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
  await page.locator('#design').getByRole('button', { name: '查看设计变量' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#design').getByRole('button', { name: '查看设计变量' })).toBeFocused();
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

test('homepage workspace supports live theme customization and component links', async ({ page }) => {
  await page.goto('/');
  const workspace = page.getByRole('region', { name: '交互工作区展示' });
  const themePanel = workspace.getByRole('complementary', { name: '实时主题调节' });
  await themePanel.getByRole('button', { name: '立体', exact: true }).click();
  await expect(themePanel.getByRole('button', { name: '立体', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await themePanel.getByRole('button', { name: '调整主题参数', exact: true }).click();
  await expect(themePanel.getByRole('group', { name: '主题参数' })).toBeVisible();
  await expect(workspace.getByRole('table')).toContainText('统一表单与设置');
  await workspace.getByRole('link', { name: '数据与文件', exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/components\/data-table$/);
});

for (const theme of ['dark', 'light'] as const) {
  test(`${theme}/comfortable: narrow workspace keeps controls and links usable`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await chooseThemeMode(page, theme);
    await chooseThemeDensity(page, 'comfortable');
    await expect(page.locator('html')).toHaveAttribute('data-density', '1');
    const workspace = page.getByRole('region', { name: '交互工作区展示' });
    const notifications = workspace.getByRole('switch', { name: '任务通知' });
    await notifications.click();
    await expect(notifications).not.toBeChecked();
    const viewport = page.locator('[data-site-scroll] > [data-overlay-viewport]');
    expect(await viewport.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    await workspace.getByRole('link', { name: '项目概览' }).click();
    await expect(page).toHaveURL(/\/docs\/components\/workspace$/);
  });
}

test('mobile homepage keeps the header on one row and honors reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText('从组件，到完整应用。');
  await expect(heading.getByText('到完整应用')).toHaveCSS('animation-name', 'none');

  const header = page.getByRole('banner');
  const links = await header.getByRole('link').all();
  const controls = [...links, header.getByRole('button', { name: '主题', exact: true })];
  const bounds = await Promise.all(controls.map(async (control) => {
    await expect(control).toBeVisible();
    const box = (await control.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    return box.y + box.height / 2;
  }));
  expect(Math.max(...bounds) - Math.min(...bounds)).toBeLessThan(2);
});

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
