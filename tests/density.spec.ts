import { test, expect } from '@playwright/test';

// Regression for nested padding and the shared density switch, independent of font size.
for (const theme of ['dark', 'light'])
  for (const density of ['compact', 'comfortable']) {
    test(`${theme}/${density}: table headers and body cells share the density contract`, async ({
      page,
    }) => {
      const compact = density === 'compact';
      await page.addInitScript(
        ({ theme, density }) => {
          localStorage.setItem('ring-theme', theme);
          localStorage.setItem('ring-density', density);
        },
        { theme, density },
      );
      for (const story of ['basic-with-footer', 'interactive']) {
        await page.goto(`http://127.0.0.1:6007/iframe.html?id=复杂-datatable-数据表格--${story}&viewMode=story&globals=theme:${theme};density:${density}`);
        const cell = page.locator('#storybook-root tbody td').first();
        await expect(cell).toHaveCSS('padding-top', compact ? '6px' : '8px');
        await expect(cell).toHaveCSS('padding-left', compact ? '10px' : '12px');
        await expect(page.locator('#storybook-root thead tr').first()).toHaveCSS(
          'height',
          compact ? '36px' : '40px',
        );
      }
      await page.goto('/docs/components/tree-table');
      const preview = page.getByTestId('site-component-preview');
      await expect(preview.locator('thead tr').first()).toHaveCSS(
        'height',
        compact ? '36px' : '40px',
      );
      const searchToolbar = page.locator('[data-example-preview="SearchAncestors"] [data-slot="tree-table-toolbar"]');
      await expect(searchToolbar).toHaveCSS('height', compact ? '32px' : '36px');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
    });
  }
