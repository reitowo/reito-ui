import { test, expect } from '@playwright/test';

test('split fills the dashboard body and switches axes in a narrow preview', async ({ page }) => {
  await page.goto('/docs/components/workspace');
  const preview = page.locator('.site-preview-stage').first();
  const split = preview.locator('[data-slot="splitter"]');
  const body = preview.locator('[data-slot="dashboard-body"]');
  const separator = split.getByRole('separator');
  await expect(separator).toHaveAttribute('aria-orientation', 'vertical');
  expect((await split.boundingBox())!.height).toBeCloseTo((await body.boundingBox())!.height, 0);
  await page.setViewportSize({ width: 420, height: 900 });
  await expect(separator).toHaveAttribute('aria-orientation', 'horizontal');
  const directory = split.getByRole('region', { name: '文件目录' });
  const file = split.getByRole('region', { name: '文件预览' });
  const directoryBox = (await directory.boundingBox())!;
  const fileBox = (await file.boundingBox())!;
  expect(directoryBox.width).toBeCloseTo(fileBox.width, 1);
  expect(directoryBox.y + directoryBox.height).toBeLessThan(fileBox.y);
  await separator.focus();
  await separator.press('ArrowDown');
  await expect.poll(async () => (await directory.boundingBox())!.height).toBeGreaterThan(directoryBox.height);
  await directory.getByRole('button', { name: 'input.tsx', exact: true }).click();
  await expect(file.getByRole('heading', { name: 'input', exact: true })).toBeVisible();
});

test('dashboard sidebar footer places its border across the full sidebar', async ({ page }) => {
  await page.goto('/docs/components/dashboard');
  const sidebar = page.locator('.site-preview-stage [data-slot="sidebar-inner"]').first();
  const footer = sidebar.locator('[data-slot="sidebar-footer"]');
  await expect(footer).toBeVisible();
  const sides = (box: { x: number; width: number }) => [box.x, box.x + box.width];
  expect(sides((await footer.boundingBox())!)).toEqual(sides((await sidebar.boundingBox())!));
  await expect(footer).toHaveCSS('border-top-style', 'solid');
});

for (const theme of ['dark', 'light']) for (const density of ['compact', 'comfortable']) {
  test(`workspace directory keyboard and pointer controls ${theme} ${density}`, async ({ page }) => {
    await page.addInitScript(({ theme, density }) => {
      localStorage.setItem('ring-theme', theme);
      localStorage.setItem('ring-density', density);
    }, { theme, density });
    await page.goto('/docs/components/workspace');
    const preview = page.getByTestId('site-component-preview');
    const tree = preview.getByRole('navigation', { name: '文件目录', exact: true });
    const src = tree.locator('[data-slot=collapsible-trigger]').filter({ hasText: /^src$/ });
    await src.focus();
    await page.keyboard.press('Enter');
    await expect(src).toHaveAttribute('aria-expanded', 'false');
    await expect(tree.getByRole('button', { name: 'button.tsx', exact: true })).toBeHidden();
    await page.keyboard.press('Space');
    await expect(src).toHaveAttribute('aria-expanded', 'true');
    const input = tree.getByRole('button', { name: 'input.tsx', exact: true });
    await input.focus();
    await page.keyboard.press('Enter');
    await expect(input).toHaveAttribute('aria-pressed', 'true');
    await expect(preview.getByRole('region', { name: '文件预览', exact: true }).getByRole('heading', { name: 'input', exact: true })).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(tree.getByRole('button', { name: 'App.tsx', exact: true })).toBeFocused();
    await expect(tree.getByRole('button', { name: 'private.tsx', exact: true })).toBeDisabled();
    const separator = preview.getByRole('separator', { name: '调整文件目录与文件预览的大小' });
    const directory = preview.getByRole('region', { name: '文件目录', exact: true });
    const before = (await directory.boundingBox())!.width;
    const handle = (await separator.boundingBox())!;
    await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
    await page.mouse.down();
    await page.mouse.move(handle.x + handle.width / 2 + 80, handle.y + handle.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect.poll(async () => (await directory.boundingBox())!.width).toBeGreaterThan(before + 40);
    const dragged = (await directory.boundingBox())!.width;
    await separator.focus();
    await page.keyboard.press('ArrowLeft');
    await expect.poll(async () => (await directory.boundingBox())!.width).toBeLessThan(dragged);
    await expect(separator).toBeFocused();
  });
}
