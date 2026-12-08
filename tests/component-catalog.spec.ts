import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const manifest = JSON.parse(readFileSync('apps/lab/src/catalog-manifest.json', 'utf8')) as {
  entries: Array<{ id: string; layer: string; category: string }>;
};

for (const layer of ['basic', 'complex', 'content']) {
  test(`every ${layer} component has a working canonical documentation page`, async ({ page }) => {
    test.setTimeout(420_000);
    const entries = manifest.entries.filter((entry) => entry.layer === layer);
    await page.goto(`/docs/components/${entries[0].id}`);
    const navigation = page.getByRole('navigation', { name: '文档导航' });
    for (const entry of entries) {
      const category = navigation.locator(`[data-category="${entry.category}"]`);
      const trigger = category.getByRole('button').first();
      if ((await trigger.getAttribute('aria-expanded')) === 'false') await trigger.click();
      await category.locator(`a[href$="/docs/components/${entry.id}"]`).click();
      await expect(page.getByTestId('site-component-preview')).toHaveAttribute(
        'data-preview',
        `${entry.layer}/${entry.id}`,
      );
      await expect(
        page.locator('.site-preview-stage').locator(':scope > *').first(),
        entry.id,
      ).toBeVisible();
      await expect(page.locator('.site-preview-error'), entry.id).toHaveCount(0);
      await expect(page.locator('#docs-title')).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        entry.id,
      ).toBe(true);
    }
  });
}
