import { test, expect } from '@playwright/test';

for (const mode of ['dark', 'light']) {
  test(`continuous theme geometry, surface and portal inheritance: ${mode}`, async ({ page }) => {
    await page.addInitScript((mode) => localStorage.setItem('ring-theme', mode), mode);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/docs/theming');
    const example = page.getByRole('region', { name: '连续主题参数' });
    await expect(example).toBeVisible({ timeout: 30_000 });
    const card = example.getByLabel('连续参数预览');
    const input = example.getByRole('textbox', { name: '工作区名称', exact: true });
    const content = card.locator('[data-slot="card-content"]');
    const density = example.getByRole('slider', { name: /连续密度/ });
    await expect(density).toHaveCount(1);
    await expect(input).toHaveCSS('height', '32px');
    await input.fill('缩放仍保留草稿');
    await density.focus();
    await density.press('ArrowRight');
    expect(parseFloat(await input.evaluate((node) => getComputedStyle(node).height))).toBeCloseTo(32.08, 1);
    await expect(input).toHaveValue('缩放仍保留草稿');
    await expect(content).toHaveCSS('padding-bottom', '12.08px');
    await expect(content).toHaveCSS('padding-top', '8.04px');

    const spacing = example.getByRole('slider', { name: /间距倍率/ });
    await spacing.press('End');
    expect(parseFloat(await content.evaluate((node) => getComputedStyle(node).paddingBottom))).toBeCloseTo(21.14, 1);
    await expect(content).toHaveCSS('row-gap', '21px');
    expect(parseFloat(await input.evaluate((node) => getComputedStyle(node).height))).toBeCloseTo(32.08, 1);

    await example.getByRole('slider', { name: /控件倍率/ }).press('End');
    expect(parseFloat(await input.evaluate((node) => getComputedStyle(node).height))).toBeCloseTo(48.12, 1);
    await example.getByRole('slider', { name: /文字倍率/ }).press('End');
    expect(parseFloat(await input.evaluate((node) => getComputedStyle(node).fontSize))).toBeCloseTo(16.9, 1);

    const before = await card.evaluate((node) => {
      const style = getComputedStyle(node);
      return { fill: style.backgroundColor, shadow: style.boxShadow };
    });
    await example.getByRole('combobox', { name: '表面样式' }).click();
    await page.getByRole('option', { name: '立体', exact: true }).click();
    await expect(card).toHaveCSS('background-color', before.fill);
    await expect(card).not.toHaveCSS('box-shadow', before.shadow);
    await example.getByRole('button', { name: '检查弹层继承' }).click();
    const dialog = page.getByRole('dialog', { name: '继承连续主题' });
    const action = dialog.getByRole('button', { name: '弹层示例操作' });
    expect(parseFloat(await action.evaluate((node) => getComputedStyle(node).height))).toBeCloseTo(48.12, 1);
    expect(await dialog.evaluate((node) => getComputedStyle(node).getPropertyValue('--rui-scale-spacing').trim())).toBe('1.75');
    expect(await dialog.evaluate((node) => node.closest('[data-surface-style]')?.getAttribute('data-surface-style'))).toBe('tactile');
    await page.keyboard.press('Escape');
    await expect(example.getByRole('button', { name: '检查弹层继承' })).toBeFocused();
    await expect(input).toHaveValue('缩放仍保留草稿');
    expect(errors).toEqual([]);
    await example.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `.logs/continuous-theme-${mode}.png` });
  });
}

test('reduced motion wins over a local motion scale', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/docs/theming');
  const example = page.getByRole('region', { name: '连续主题参数' });
  await expect(example).toBeVisible({ timeout: 30_000 });
  await example.getByRole('slider', { name: /动效时长倍率/ }).press('End');
  const save = example.getByRole('button', { name: '保存本地示例' });
  expect(await save.evaluate((node) => getComputedStyle(node).getPropertyValue('--rui-scale-motion').trim())).toBe('0');
  expect(parseFloat(await save.evaluate((node) => getComputedStyle(node).transitionDuration))).toBeLessThanOrEqual(0.001);
});
