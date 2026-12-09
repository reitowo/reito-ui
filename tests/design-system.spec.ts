import { test, expect } from '@playwright/test';

const designSystem = '/docs/design-language';

test('design overview and searchable mobile drawer open the same topics', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: '文档与组件目录' });
  await expect(trigger).toBeVisible();
  await trigger.click();
  const drawer = page.getByRole('dialog', { name: '站点目录' });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole('link', { name: '工作台', exact: true })).toBeVisible();
  const search = drawer.getByRole('textbox', { name: '搜索文档与组件' });
  await search.fill('设计系统');
  await drawer.getByRole('link', { name: '总览', exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/design-language$/);
  await expect(drawer).toHaveCount(0);
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('设计系统');
  const topics = main.getByRole('navigation', { name: '设计系统专题' });
  await expect(topics.getByRole('link')).toHaveCount(3);
  await topics.getByRole('link', { name: '尺度与圆角' }).click();
  await expect(page).toHaveURL(/\/design-language\/geometry$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('surface theme and density controls update real previews', async ({ page }) => {
  await page.goto(designSystem + '/surfaces');
  const canvas = page.locator('.design-surface-canvas');
  await page.getByRole('button', { name: '浅色', exact: true }).click();
  await expect(canvas).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: '轻立体', exact: true }).click();
  await expect(canvas).toHaveAttribute('data-surface-style', 'tactile');
  await page.getByRole('button', { name: '更多操作' }).click();
  await expect(page.getByRole('menuitem', { name: '恢复默认' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: '更多操作' })).toBeFocused();

  await page.goto(designSystem + '/geometry');
  const measurements = page.locator('.design-measurements dd');
  await expect(measurements.first()).toHaveText('32 px');
  const density = page.getByRole('textbox', { name: '界面密度数值' });
  await density.fill('63');
  await density.press('Tab');
  await expect(page.locator('.design-geometry-canvas')).toHaveAttribute('data-density', '0.63');
  await expect(measurements.first()).toHaveText('33 px');
  const inner = page.locator('.design-nesting-inner [data-slot="listbox"]');
  const initialRadius = await inner.evaluate((node) => getComputedStyle(node).borderTopLeftRadius);
  await page.getByRole('button', { name: '放宽圆角' }).click();
  await expect
    .poll(() => inner.evaluate((node) => getComputedStyle(node).borderTopLeftRadius))
    .not.toBe(initialRadius);
});

test('focus preview supports menu keyboard return, clear action, and tab navigation', async ({
  page,
}) => {
  await page.goto(designSystem + '/focus');
  const display = page.getByRole('button', { name: '显示', exact: true });
  await display.press('Enter');
  await expect(page.getByRole('menuitem', { name: '工作台', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(display).toBeFocused();

  const field = page.getByRole('textbox', { name: '搜索工作区' });
  await field.press('Tab');
  const clear = page.getByRole('button', { name: '清除搜索' });
  await expect(clear).toBeFocused();
  await clear.press('Enter');
  await expect(field).toHaveValue('');
  await expect(field).toBeFocused();

  await page.getByRole('tab', { name: '项目' }).press('ArrowRight');
  const activity = page.getByRole('tab', { name: '活动' });
  await expect(activity).toBeFocused();
  await activity.press('Space');
  await expect(activity).toHaveAttribute('aria-selected', 'true');
});
