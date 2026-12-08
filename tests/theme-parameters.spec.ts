import { test, expect } from '@playwright/test';
import { hasPaintedShadow } from './helpers/paint';

for (const mode of ['dark', 'light']) {
  test(`${mode}: tactile depth includes the field, list and highlighted menu row`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript((scheme) => {
      if (sessionStorage.getItem('tactile-ready')) return;
      localStorage.setItem('ring-theme', scheme);
      localStorage.setItem('ring-theme-adjustments', JSON.stringify({
        surfaceStyle: 'flat',
        scale: { spacing: 1.1 },
      }));
      sessionStorage.setItem('tactile-ready', '1');
    }, mode);
    await page.goto('/docs/components/listbox');
    const html = page.locator('html');
    const sample = page.getByTestId('site-component-preview');
    const input = sample.getByRole('textbox', { name: /^搜索/ });
    const list = sample.locator('[data-slot="listbox-viewport"]');
    const selected = sample.getByRole('option', { selected: true });
    await expect(html).toHaveAttribute('data-surface-style', 'card');
    expect(hasPaintedShadow(await list.evaluate((element) => getComputedStyle(element).boxShadow))).toBe(false);
    await page.getByRole('button', { name: '主题', exact: true }).click();
    const panel = page.getByRole('dialog', { name: '主题选择' });
    await expect(panel.getByRole('button', { name: '极简', exact: true })).toHaveCount(0);
    await panel.getByRole('button', { name: '立体', exact: true }).click();
    await expect(html).toHaveAttribute('data-surface-style', 'tactile');
    await expect(input).toHaveCSS('box-shadow', /inset/);
    await expect(list).toHaveCSS('box-shadow', /inset/);
    await expect(selected).toHaveCSS('box-shadow', /inset/);
    await panel.getByRole('button', { name: /^主色 / }).click();
    const menu = page.getByRole('menu', { name: '选择主色' });
    await expect(menu).toHaveCSS('box-shadow', /inset/);
    const row = menu.getByRole('menuitemradio', { name: '灰白', exact: true });
    await row.hover();
    await expect(row).toHaveCSS('box-shadow', /inset/);
    await expect(menu.getByRole('menuitemradio', { name: '红色', exact: true })).toHaveCSS('box-shadow', 'none');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('ring-theme-adjustments')!)))
      .toEqual({ surfaceStyle: 'tactile', scale: { spacing: 1.1 } });
    await page.goto('/docs/components/command');
    const commandSample = page.getByTestId('site-component-preview');
    await expect(commandSample.locator('[data-slot="command"]').first()).toHaveCSS('box-shadow', /inset/);
    await expect(commandSample.locator('[data-slot="command-item"][data-selected]').first()).toHaveCSS('box-shadow', /inset/);
  });

  test(`${mode}: numeric density and parameter edits update the page without resizing the editor`, async ({
    page,
  }) => {
    await page.addInitScript((mode) => {
      if (sessionStorage.getItem('parameters-ready')) return;
      localStorage.setItem('ring-theme', mode);
      localStorage.setItem('ring-density', '0.5');
      localStorage.removeItem('ring-theme-adjustments');
      sessionStorage.setItem('parameters-ready', '1');
    }, mode);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/docs/components/button');
    const save = page
      .getByTestId('site-component-preview')
      .getByRole('button', { name: '保存更改', exact: true });
    await expect(save).toBeVisible();
    await save.click();
    await page.getByRole('button', { name: '主题', exact: true }).click();
    const panel = page.getByRole('dialog', { name: '主题选择' });
    const density = panel.getByLabel('界面密度数值', { exact: true });
    const popupViewport = panel.locator('[data-overlay-viewport]');
    await expect(popupViewport).toHaveCSS('scrollbar-width', 'none');
    expect(
      await popupViewport.evaluate((node) => node.scrollWidth - node.clientWidth),
    ).toBeLessThanOrEqual(1);
    await expect(panel.getByRole('link', { name: '主题编辑器' })).toBeInViewport();
    await expect(panel.getByRole('button', { name: '查看设计变量' })).toBeInViewport();
    await expect(panel.locator('[data-slot="theme-parameter-scrub"]')).toHaveCount(0);
    await expect(panel.locator('[data-slot="slider-track"]')).toHaveCount(1);
    const sliderThumb = panel.locator('[data-slot="slider-thumb"]').first();
    const handle = (await sliderThumb.boundingBox())!;
    await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
    await page.mouse.down();
    await page.mouse.move(handle.x + handle.width / 2 + 40, handle.y + handle.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect
      .poll(async () => parseFloat((await page.locator('html').getAttribute('data-density'))!))
      .toBeGreaterThan(0.55);
    await density.fill('63');
    await density.press('Tab');
    await expect(page.locator('html')).toHaveAttribute('data-density', '0.63');
    await expect(density).toHaveValue('63%');
    await density.press('ArrowDown');
    await density.press('Tab');
    await expect(density).toHaveValue('62%');
    await density.fill('');
    await density.press('Tab');
    await expect(density).toHaveValue('62%');
    await panel.getByRole('button', { name: '调整主题参数' }).click();
    for (const row of await panel.locator('[data-slot="theme-parameter"]').filter({
      has: page.locator('[data-slot="slider-track"]'),
    }).all()) {
      await expect
        .poll(() =>
          row.evaluate((node) => {
            const track = node.querySelector('[data-slot="slider-track"]')!.getBoundingClientRect();
            const number = node.querySelector('input[aria-label$="数值"]')!.getBoundingClientRect();
            const label = node.querySelector('label')!.getBoundingClientRect();
            if (track.top < number.bottom || track.width < node.clientWidth - 1) return Infinity;
            return Math.abs(label.y + label.height / 2 - number.y - number.height / 2);
          }),
        )
        .toBeLessThan(1);
    }
    const size = panel.getByLabel('控件倍率数值', { exact: true });
    const editorHeight = await size.evaluate((node) => getComputedStyle(node).height);
    await size.fill('0');
    await expect(save).not.toHaveCSS('height', '0px');
    await size.press('Tab');
    await expect(size).toHaveValue('0.75');
    await size.fill('1.5');
    await size.press('Tab');
    await expect
      .poll(async () => parseFloat(await save.evaluate((node) => getComputedStyle(node).height)))
      .toBeCloseTo(49.44, 1);
    await expect(size).toHaveCSS('height', editorHeight);
    await panel.getByLabel('间距倍率数值', { exact: true }).fill('1.25');
    await panel.getByLabel('圆角基准数值', { exact: true }).fill('0.62');
    await panel.getByLabel('圆角基准数值', { exact: true }).press('Tab');
    await expect(save).not.toHaveCSS('border-top-left-radius', '4px');
    await expect(page.getByText('已保存 1 次', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await page.reload();
    await expect
      .poll(async () => parseFloat(await save.evaluate((node) => getComputedStyle(node).height)))
      .toBeCloseTo(49.44, 1);
    await page.getByRole('button', { name: '主题', exact: true }).click();
    await panel.getByRole('button', { name: '调整主题参数' }).click();
    await expect(panel.getByLabel('控件倍率数值', { exact: true })).toHaveValue('1.50');
    await expect(panel.getByLabel('圆角基准数值', { exact: true })).toHaveValue('0.62');
    await panel.getByRole('button', { name: '返回', exact: true }).click();
    await panel.getByRole('button', { name: '恢复默认主题' }).click();
    await expect(save).toHaveCSS('height', '32px');
    expect(
      await page.evaluate(() => JSON.parse(localStorage.getItem('ring-theme-adjustments')!)),
    ).toEqual({ scale: {} });
    expect(errors).toEqual([]);
  });
}

test('narrow parameter editor stays within the viewport and all controls are reachable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/docs/components/button');
  await page.getByRole('button', { name: '主题', exact: true }).click();
  const panel = page.getByRole('dialog', { name: '主题选择' });
  await panel.getByRole('button', { name: '调整主题参数' }).click();
  const radius = panel.getByLabel('圆角基准数值', { exact: true });
  await radius.focus();
  await radius.press('ArrowUp');
  await expect(radius).toHaveValue('0.26');
  const box = (await panel.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  expect(box.y + box.height).toBeLessThanOrEqual(700);
  expect(await panel.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
});

test('documentation navigation overlays its rail and moves the selected preview tab indicator', async ({
  page,
}) => {
  await page.goto('/docs/components/input-mask');
  for (const label of [/动作与命令/, /选择与调节/, /导航与菜单/])
    await page.locator('#docs-sidebar').getByRole('button', { name: label }).click();
  const sidebar = page.locator('.docs-nav-scroll');
  const viewport = sidebar.locator('[data-overlay-viewport]');
  await expect(viewport).toHaveCSS('scrollbar-width', 'none');
  const rail = sidebar.locator('[data-slot="scroll-area-scrollbar"]');
  await expect(rail).toHaveCSS('position', 'absolute');
  await expect(rail).toBeInViewport();
  expect(await viewport.evaluate((node) => node.clientWidth)).toBe(
    await sidebar.evaluate((node) => node.clientWidth),
  );
  const track = await rail.boundingBox();
  const bounds = await viewport.boundingBox();
  expect(track!.x + track!.width).toBeLessThanOrEqual(bounds!.x + bounds!.width);
  const initialScroll = await viewport.evaluate((node) => node.scrollTop);
  await viewport.hover();
  await page.mouse.wheel(0, 550);
  await expect
    .poll(() => viewport.evaluate((node) => node.scrollTop))
    .toBeGreaterThan(initialScroll);

  const tabs = page.getByRole('tablist', { name: '示例内容', exact: true });
  const indicator = tabs.locator('[data-slot="tabs-indicator"]');
  await expect(indicator).toBeVisible();
  const initial = await indicator.evaluate((node) => node.getBoundingClientRect().left);
  await tabs.getByRole('tab', { name: '预览' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: '源码' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(tabs.getByRole('tab', { name: '源码' })).toHaveAttribute('aria-selected', 'true');
  await expect
    .poll(() => indicator.evaluate((node) => node.getBoundingClientRect().left))
    .toBeGreaterThan(initial);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect
    .poll(() => indicator.evaluate((node) => parseFloat(getComputedStyle(node).transitionDuration)))
    .toBeLessThan(0.01);
});
