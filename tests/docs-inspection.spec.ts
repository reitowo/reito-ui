import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { densityField } from './theme-menu';
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');

for (const mode of ['dark', 'light'])
  for (const width of [1451, 390]) {
    test(`natural card preview and blueprint inspection ${mode}/${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1244 });
      await page.addInitScript((mode) => {
        localStorage.setItem('ring-theme', mode);
        localStorage.setItem('ring-density', 'compact');
      }, mode);
      await page.goto('/docs/components/card');
      const preview = page.getByTestId('site-component-preview');
      const actions = preview.locator('[data-slot="card-footer"]');
      await expect(actions).toBeVisible();
      const geometry = await preview.locator('.site-preview-stage').evaluate((stage) => {
        const content = stage.querySelector('.site-preview-content')!;
        const css = getComputedStyle(stage);
        return {
          actual: stage.getBoundingClientRect().height,
          needed:
            content.getBoundingClientRect().height +
            parseFloat(css.paddingTop) +
            parseFloat(css.paddingBottom),
        };
      });
      expect(Math.abs(geometry.actual - geometry.needed)).toBeLessThan(1);
      await expect(page.locator('.docs-resources summary, .docs-review summary')).toHaveCount(0);
      await expect(page.getByRole('navigation', { name: '开发资源' })).toBeVisible();
      await expect(page.getByRole('region', { name: '检查记录' })).toHaveCount(0);
      await preview.getByRole('button', { name: '尺寸', exact: true }).click();
      await actions.hover();
      const readout = page.getByRole('complementary', { name: '设计尺寸' });
      await expect(readout.locator('strong')).toHaveText('card-footer');
      await expect(preview.locator('.preview-inspector-box')).toHaveCSS(
        'border-top-style',
        'dashed',
      );
      const padding = await actions.evaluate((node) => getComputedStyle(node).paddingLeft);
      const token = readout
        .locator('dl > div')
        .filter({ hasText: '--rui-component-card-padding-x' });
      await expect(token.locator('dd')).toHaveText(padding);
      const units = readout.getByRole('group', { name: '尺寸单位' });
      await units.getByRole('button', { name: 'rem', exact: true }).click();
      const rootSize = await page.evaluate(() =>
        parseFloat(getComputedStyle(document.documentElement).fontSize),
      );
      expect(parseFloat(await token.locator('dd').innerText())).toBeCloseTo(
        parseFloat(padding) / rootSize,
        3,
      );
      await expect(preview.locator('.preview-inspector-width')).toContainText('rem');
      await expect(units.getByRole('button', { name: 'rem', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      if (width === 1451) {
        const previous = await page.evaluate(() => {
          const original = document.documentElement.style.fontSize;
          document.documentElement.style.fontSize = '20px';
          return original;
        });
        await expect
          .poll(async () => {
            const currentPadding = await actions.evaluate((node) =>
              parseFloat(getComputedStyle(node).paddingLeft),
            );
            return Math.abs(
              parseFloat(await token.locator('dd').innerText()) - currentPadding / 20,
            );
          })
          .toBeLessThan(0.001);
        await page.evaluate((value) => {
          document.documentElement.style.fontSize = value;
        }, previous);
      }
      await units.getByRole('button', { name: 'px', exact: true }).click();
      await expect(token.locator('dd')).toHaveText(padding);
      const action = preview.getByRole('button', { name: '打开工作区', exact: true });
      await action.focus();
      await expect(readout.locator('strong')).toHaveText('button');
      await action.click();
      await expect(preview.getByRole('button', { name: '关闭工作区', exact: true })).toBeVisible();
      await preview.getByRole('button', { name: '尺寸', exact: true }).click();
      await expect(readout).toHaveCount(0);
      await page.addScriptTag({ content: axe });
      expect(
        await page.evaluate(async () =>
          (
            await (window as any).axe.run(document, {
              runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
            })
          ).violations.map((v: any) => ({
            id: v.id,
            targets: v.nodes.map((node: any) => node.target),
          })),
        ),
      ).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.screenshot({ path: `.logs/docs-inspection-${mode}-${width}.png` });
    });
  }

for (const mode of ['dark', 'light']) {
  test(`theme palette and token dialog keep their keyboard scope ${mode}`, async ({ page }) => {
    await page.addInitScript((mode) => localStorage.setItem('ring-theme', mode), mode);
    await page.goto('/docs/components/card');
    const trigger = page.getByRole('button', { name: '主题', exact: true });
    await trigger.click();
    const primary = page.getByRole('button', { name: /^主色 / });
    await primary.click();
    const blue = page.getByRole('menuitemradio', { name: '蓝色', exact: true });
    await blue.click();
    await expect(blue).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('Escape');
    await expect(primary).toBeFocused();
    await expect(densityField(page)).toBeVisible();
    await page.getByRole('button', { name: '查看设计变量', exact: true }).click();
    await expect(page.getByRole('dialog', { name: '设计变量', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });
  test(`continuous density keeps state, token readout and persistence ${mode}`, async ({
    page,
  }) => {
    await page.addInitScript((mode) => {
      if (sessionStorage.getItem('inspection-density-ready')) return;
      localStorage.setItem('ring-theme', mode);
      localStorage.setItem('ring-density', 'compact');
      sessionStorage.setItem('inspection-density-ready', '1');
    }, mode);
    await page.goto('/docs/components/card');
    const preview = page.getByTestId('site-component-preview');
    const actions = preview.locator('[data-slot="card-footer"]');
    await preview.getByRole('button', { name: '尺寸', exact: true }).click();
    await actions.hover();
    await page.getByRole('button', { name: '主题', exact: true }).click();
    const field = densityField(page);
    await expect(field).toHaveValue('50%');
    await field.focus();
    for (let index = 0; index < 13; index++) await field.press('ArrowUp');
    await field.press('Tab');
    await expect(field).toHaveValue('63%');
    await expect(page.locator('html')).toHaveAttribute('data-density', '0.63');
    const token = page
      .getByRole('complementary', { name: '设计尺寸' })
      .locator('dl > div')
      .filter({ hasText: '--rui-component-card-padding-x' });
    await expect(token.locator('dd')).toHaveText(
      await actions.evaluate((node) => getComputedStyle(node).paddingLeft),
    );
    await page.keyboard.press('Escape');
    const action = preview.getByRole('button', { name: '打开工作区', exact: true });
    await expect
      .poll(() => action.evaluate((node) => node.getBoundingClientRect().height))
      .toBeCloseTo(33.04, 1);
    await action.click();
    await expect(preview.getByRole('button', { name: '关闭工作区', exact: true })).toBeVisible();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-density', '0.63');
    await expect(page.getByRole('complementary', { name: '设计尺寸' })).toHaveCount(0);
    await page.getByRole('button', { name: '主题', exact: true }).click();
    await expect(field).toHaveValue('63%');
    await field.fill('0');
    await field.press('Tab');
    await expect(page.locator('html')).toHaveAttribute('data-density', '0');
    await field.fill('100');
    await field.press('Tab');
    await expect(page.locator('html')).toHaveAttribute('data-density', '1');
    await page.getByRole('button', { name: '恢复默认主题', exact: true }).click();
    await expect(field).toHaveValue('50%');
  });
}
