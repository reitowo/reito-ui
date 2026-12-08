import { test, expect } from '@playwright/test';

for (const theme of ['dark', 'light'])
  for (const density of ['compact', 'comfortable'])
    for (const width of [1440, 390]) {
      test(`preview canvas: ${theme}/${density}/${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 1000 });
        await page.addInitScript(
          ({ theme, density }) => {
            localStorage.setItem('ring-theme', theme);
            localStorage.setItem('ring-density', density);
          },
          { theme, density },
        );
        await page.goto('/docs/components/composition');
        const preview = page.getByTestId('site-component-preview');
        const nextPage = page
          .getByRole('navigation', { name: '上一页与下一页' })
          .locator('a.is-next');
        expect(
          await nextPage.evaluate((link) => {
            const box = link.getBoundingClientRect();
            const arrow = link.querySelector('svg')!.getBoundingClientRect();
            const style = getComputedStyle(link);
            return Math.abs(
              box.right -
                parseFloat(style.paddingRight) -
                parseFloat(style.borderRightWidth) -
                arrow.right,
            );
          }),
        ).toBeLessThan(1);
        const input = preview.getByRole('textbox', { name: '消息内容', exact: true });
        await expect(input).toBeVisible();
        if (width >= 1280) {
          await expect(page.getByRole('navigation', { name: '本页目录', exact: true })).toBeVisible();
          await expect(page.getByRole('button', { name: /^本页目录/ })).toBeHidden();
        } else {
          await expect(page.getByRole('button', { name: /^本页目录/ })).toBeVisible();
        }
        await input.fill('保留查询');
        const canvas = preview.locator('.site-preview-stage');
        const canvasBox = await canvas.boundingBox();
        expect(canvasBox!.height).toBeGreaterThanOrEqual(448);
        if (width > 900) {
          expect(canvasBox!.width).toBeGreaterThan(800);
          const panels = preview.getByRole('region', { name: '消息记录', exact: true });
          const alerts = preview.getByRole('region', { name: '最近告警', exact: true });
          expect(
            Math.abs((await panels.boundingBox())!.y - (await alerts.boundingBox())!.y),
          ).toBeLessThan(2);
          await preview.getByRole('button', { name: '窄屏预览', exact: true }).click();
          await expect
            .poll(async () => (await preview.locator('.site-preview-content').boundingBox())!.width)
            .toBeLessThanOrEqual(384);
          await expect(input).toHaveValue('保留查询');
          await preview.getByRole('button', { name: '自适应宽度', exact: true }).click();
        }
        await preview.getByRole('button', { name: '查询', exact: true }).click();
        await expect(preview.getByText('已应用本地查询：保留查询')).toBeVisible();
        await preview.getByRole('button', { name: '重置', exact: true }).click();
        await expect(input).toHaveValue('');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        await page.screenshot({ path: `.logs/docs-canvas-${theme}-${density}-${width}.png` });
        await preview.getByRole('tab', { name: '源码', exact: true }).click();
        await expect(preview.locator('[data-slot=code-content]')).toContainText('CompositionDemo');
      });
    }
