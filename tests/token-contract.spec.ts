import { test, expect } from '@playwright/test';

for (const density of ['compact', 'comfortable']) test(`tokens drive actual control styles without CSS slot overrides: ${density}`, async ({ page }) => {
  await page.addInitScript(density => localStorage.setItem('ring-density', density), density);
  await page.goto('/docs/components/input');
  const preview = page.getByTestId('site-component-preview');
  const input = preview.getByRole('textbox', { name: '工作区名称', exact: true });
  await expect(input).toHaveCSS('height', density === 'compact' ? '32px' : '36px');
  await expect(input).toHaveCSS('font-size', '13px');
  await page.evaluate(() => {
    const root = document.documentElement.style;
    root.setProperty('--rui-control-height', '44px');
    root.setProperty('--rui-font-interface', '18px');
    root.setProperty('--rui-radius-control', '3px');
    root.setProperty('--rui-space-1', '5px');
  });
  await expect(input).toHaveCSS('height', '44px');
  await expect(input).toHaveCSS('font-size', '18px');
  await expect(input).toHaveCSS('border-radius', '3px');
  await expect(input).toHaveCSS('padding-left', '12.5px');
  await input.fill('修改 token 后仍然能输入');
  await expect(input).toHaveValue('修改 token 后仍然能输入');
  const readonly = page.getByRole('region', { name: '用法示例' }).getByRole('textbox', { name: '只读', exact: true });
  const surfaces = await readonly.evaluate((el) => {
    const rest = document.querySelector('[data-testid="site-component-preview"] input:not([readonly]):not([disabled])');
    return {
      readonly: getComputedStyle(el).backgroundColor,
      rest: rest ? getComputedStyle(rest).backgroundColor : '',
      opacity: getComputedStyle(el).opacity,
    };
  });
  expect(surfaces.readonly).not.toBe(surfaces.rest);
  expect(surfaces.opacity).toBe('1');

  await page.goto('/docs/components/button');
  const button = preview.getByRole('button', { name: '保存更改', exact: true });
  await expect(button).toBeVisible();
  await page.evaluate(() => {
    const root = document.documentElement.style;
    root.setProperty('--rui-button-height', '44px');
    root.setProperty('--rui-action-font-size', '18px');
    root.setProperty('--rui-font-interface', '18px');
    root.setProperty('--rui-radius-sm', '3px');
    root.setProperty('--rui-font-weight-regular', '600');
  });
  await expect(button).toHaveCSS('height', '44px');
  await expect(button).toHaveCSS('font-size', '18px');
  await expect(button).toHaveCSS('border-radius', '3px');
  await expect(button).toHaveCSS('font-weight', '600');
  await button.click();
  await expect(preview.getByText('已保存 1 次')).toBeVisible();

});

test('generated container breakpoints preserve desktop and narrow workspace layout', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(process.env.RING_WORKBENCH_URL || 'http://127.0.0.1:5175/');
  const dashboard = page.locator('[data-slot="dashboard-group"]');
  await expect(dashboard).toHaveAttribute('data-layout', 'wide');
  const navigation = page.getByRole('navigation', { name: '工作台导航' });
  expect((await navigation.boundingBox())!.width).toBeLessThan(300);
  await page.setViewportSize({ width: 640, height: 720 });
  await expect(dashboard).toHaveAttribute('data-layout', 'narrow');
  const draft = page.getByRole('textbox', { name: '消息草稿', exact: true });
  await expect(draft).toBeVisible();
  await draft.fill('窄屏导航保持会话草稿');
  const before = await draft.boundingBox();
  await page.getByRole('button', { name: '打开导航', exact: true }).click();
  const drawer = page.getByRole('dialog');
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole('navigation', { name: '工作台导航' })).toBeVisible();
  const after = await page.locator('textarea[aria-label="消息草稿"]').boundingBox();
  expect(after?.width).toBe(before?.width);
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(draft).toHaveValue('窄屏导航保持会话草稿');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
