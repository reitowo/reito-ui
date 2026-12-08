import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('only the three maintained layers reach the public catalog and package', async ({ page }) => {
  const pkg = JSON.parse(readFileSync('packages/ui/package.json', 'utf8'));
  expect(pkg.exports).not.toHaveProperty('./affect');
  expect(pkg.exports).not.toHaveProperty('./native');
  const manifest = JSON.parse(readFileSync('apps/lab/src/catalog-manifest.json', 'utf8'));
  expect(pkg.exports['./ai']).toBeUndefined();
  expect(pkg.exports['./content']).toBeDefined();
  expect(manifest.entries.map((entry: { id: string }) => entry.id)).toEqual(expect.arrayContaining(['tree', 'date-picker', 'data-table', 'virtual-scroller', 'combobox', 'markdown-content', 'code-block']));
  expect(
    [...new Set(manifest.entries.map((entry: { layer: string }) => entry.layer))].sort(),
  ).toEqual(['basic', 'complex', 'content']);
  await page.goto('/docs/components');
  await expect(page.locator('.docs-component-card')).toHaveCount(manifest.entries.length);
  await expect(page.getByRole('group', { name: '内容类型' })).toHaveCount(0);
});

test('removed component URLs do not redirect or render stale implementations', async ({ page }) => {
  for (const id of ['agent-lanes', 'approval-card', 'segmented-control', 'native-select', 'composer', 'tool-call', 'resource-view', 'calendar', 'table']) {
    await page.goto(`/docs/components/${id}`);
    await expect(page.getByRole('heading', { level: 1, name: '没有这一页' })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(`/docs/components/${id}`);
    await expect(page.getByTestId('site-component-preview')).toHaveCount(0);
  }
});

test('homepage composes maintained controls and table inside shared panels', async ({ page }) => {
  await page.goto('/');
  const showcase = page.getByRole('region', { name: '基础组件' });
  const add = showcase.getByRole('button', { name: '添加项目', exact: true });
  await expect(add).toHaveCSS('height', '32px');
  await add.click();
  await expect(showcase.getByRole('button', { name: '已添加', exact: true })).toBeVisible();
  await expect(showcase.getByRole('table')).toBeVisible();
  await expect(showcase.locator('[data-slot="panel"]')).toHaveCount(3);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('retained documentation renders its body and uses basic Tabs for package managers', async ({
  page,
}) => {
  await page.goto('/docs/installation');
  await expect(page.locator('.docs-prose')).toBeVisible();
  await page.getByRole('tab', { name: 'pnpm', exact: true }).first().click();
  await expect(page.locator('[data-slot="code-content"]').first()).toContainText('pnpm add');
  await page.getByRole('tab', { name: 'npm', exact: true }).first().click();
  await expect(page.locator('[data-slot="code-content"]').first()).toContainText('npm install');
});
