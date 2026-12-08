import { test, expect } from '@playwright/test';
const base = process.env.RING_PREVIEW_BASE || '/';

test('inline previews and canonical links work under the deployment base', async ({ page }) => {
  const documents: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'document') documents.push(request.url());
  });
  await page.goto(base + 'docs/components?category=actions');
  const card = page.locator('.docs-component-card[data-component=button]');
  await expect(card.locator('.component-thumbnail')).toHaveAttribute('data-state', 'ready');
  await expect(card.locator('.component-thumbnail')).toHaveAttribute('inert', '');
  await expect(card.locator('[data-thumbnail-id="button"]')).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  expect(documents).toHaveLength(1);
  await card.locator('.docs-component-link').click();
  await expect(page).toHaveURL(new RegExp(base + 'docs/components/button$'));
  await expect(page.getByTestId('site-component-preview')).toBeVisible();
  expect(documents).toHaveLength(1);
});
