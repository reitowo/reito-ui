import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { chooseThemeMode, chooseThemeDensity } from './theme-menu';
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
for (const theme of ['dark', 'light'])
  for (const density of ['compact', 'comfortable']) {
    test(`documentation and component portals stay accessible: ${theme}/${density}`, async ({
      page,
    }) => {
      await page.addInitScript(
        ({ theme, density }) => {
          localStorage.setItem('ring-theme', theme);
          localStorage.setItem('ring-density', density);
        },
        { theme, density },
      );
      await page.goto('/docs/components/dialog');
      const trigger = page.getByRole('button', { name: '编辑项目', exact: true });
      await expect(trigger).toBeVisible();
      await page.addScriptTag({ content: axe });
      const violations = await page.evaluate(async () =>
        (
          await (window as any).axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
          })
        ).violations.map((item: any) => ({
          id: item.id,
          targets: item.nodes.map((node: any) => node.target),
        })),
      );
      expect(violations).toEqual([]);
      await trigger.click();
      const dialog = page.getByRole('dialog', { name: '编辑项目' });
      await expect(dialog).toBeVisible();
      await page.keyboard.press('Tab');
      expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
    });
  }
test('theme and density persist in the shared navigation', async ({ page }) => {
  await page.goto('/docs/components/button');
  await chooseThemeDensity(page, 'comfortable');
  await chooseThemeMode(page, 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-density', '1');
  await expect(
    page.getByTestId('site-component-preview').getByRole('button', { name: '保存更改', exact: true }),
  ).toHaveCSS(
    'height',
    '36px',
  );
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
