import { test, expect } from '@playwright/test';

for (const theme of ['light', 'dark'])
  for (const surface of ['card', 'tactile']) {
    test(`regional tokens keep flush tables and independent header/footer insets ${theme}/${surface}`, async ({
      page,
    }) => {
      await page.goto(`/?page=panel-slots&theme=${theme}&surface=${surface}&regionTokens`);
      const records = page.getByRole('region', { name: 'records', exact: true });
      await expect(records.locator('[data-slot="panel-header"]')).toHaveCSS('padding-left', '20px');
      await expect(records.locator('[data-slot="panel-footer"]')).toHaveCSS('padding-left', '14px');
      await expect(records.locator('[data-slot="panel-body"]')).toHaveCSS('padding', '0px');
      await expect(records.locator('[data-slot="table-head"]').first()).toHaveCSS(
        'padding-left',
        '18px',
      );
      await expect(records.locator('[data-slot="table-cell"]').first()).toHaveCSS(
        'padding-left',
        '10px',
      );
      const loading = page.getByRole('region', { name: 'loading', exact: true });
      await expect(loading.locator('[data-slot="panel-body"]')).toHaveCSS('padding-left', '8px');
      await expect(page.getByRole('alert')).toHaveText('暂时无法读取，请重试。');
      await page.setViewportSize({ width: 390, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    });
  }
