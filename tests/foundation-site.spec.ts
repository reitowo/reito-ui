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

test('homepage composes workspace controls, table, and live theme controls', async ({ page }) => {
  await page.goto('/');
  const workspace = page.getByRole('region', { name: '交互工作区展示' });
  await expect(workspace.getByRole('complementary', { name: '实时主题调节' })).toBeVisible();
  await expect(workspace.getByRole('table')).toBeVisible();
  await workspace.getByRole('button', { name: '完成组织文件与数据' }).click();
  await expect(workspace.getByRole('button', { name: '重新打开组织文件与数据' })).toBeVisible();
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
