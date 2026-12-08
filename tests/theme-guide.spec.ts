import { test, expect } from '@playwright/test';
for (const theme of ['dark', 'light']) {
  test(`theme examples live within the canonical documentation page: ${theme}`, async ({
    page,
  }) => {
    await page.addInitScript((theme) => localStorage.setItem('ring-theme', theme), theme);
    await page.goto('/docs/theming');
    await expect(page.getByRole('heading', { level: 1, name: '主题', exact: true })).toBeVisible();
    const playground = page.getByRole('region', { name: '主题交互示例' });
    await expect(playground).toBeVisible();
    const input = playground.locator('#guide-workspace');
    await expect(input).toHaveAccessibleName('工作区名称');
    await input.fill('主题检查工作区');
    await playground.getByRole('button', { name: '保存工作区', exact: true }).click();
    await expect(playground.getByRole('status').first()).toContainText('已保存在当前示例中');
    await playground.getByRole('button', { name: '查看局部主题弹窗', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: '局部主题也进入弹层' });
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((node) => getComputedStyle(node).colorScheme)).toContain('light');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await page.keyboard.press('Escape');
    await expect(
      playground.getByRole('button', { name: '查看局部主题弹窗', exact: true }),
    ).toBeFocused();
  });
}
