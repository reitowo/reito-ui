import { test, expect } from '@playwright/test';

test('API names and readable titles share gallery/sidebar search without stretching a lone card', async ({
  page,
}) => {
  await page.goto('/docs/components?q=OneTimeCode');
  const card = page.locator('.docs-component-card');
  await expect(card).toHaveCount(1);
  await expect(card).toHaveAttribute('data-component', 'one-time-code');
  const grid = await page.locator('.docs-component-grid').boundingBox(),
    box = await card.boundingBox();
  expect(box!.width / grid!.width).toBeLessThan(0.35);
  await page.getByRole('textbox', { name: '筛选组件', exact: true }).fill('one_time_code');
  await expect(card).toHaveCount(1);
  await page.getByRole('textbox', { name: '搜索文档与组件', exact: true }).fill('OneTimeCode');
  const nav = page.getByRole('navigation', { name: '文档导航', exact: true });
  await expect(nav.getByRole('link', { name: 'One Time Code', exact: true })).toBeVisible();
  await page
    .getByRole('textbox', { name: '筛选组件', exact: true })
    .fill('界面强调色不应匹配不存在描述');
  await expect(card).toHaveCount(0);
});
