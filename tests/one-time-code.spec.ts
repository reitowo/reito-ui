import { chooseThemeDensity, chooseThemeMode } from './theme-menu';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/docs/components/one-time-code');
  const preview = page.getByTestId('site-component-preview');
  await preview.getByRole('button', { name: '测试验证码状态' }).click();
  await expect(preview.getByRole('group', { name: 'JumpServer 验证码' })).toBeVisible();
});

test('locked and expired values are absent from the rendered code and copy action', async ({ page }) => {
  const preview = page.getByTestId('site-component-preview');
  const display = preview.getByRole('group', { name: 'JumpServer 验证码' });
  await expect(display.locator('code')).toHaveText('123456');
  await preview.getByRole('button', { name: '锁定示例码' }).click();
  await expect(display).toContainText('解锁后可查看');
  await expect(display.locator('code')).toHaveCount(0);
  await expect(display).not.toContainText('123456');
  await expect(display.getByRole('button')).toHaveCount(0);
  await preview.getByRole('button', { name: '解锁示例码' }).click();
  await preview.getByRole('button', { name: '使示例码过期' }).click();
  await expect(display).toContainText('已过期，等待刷新');
  await expect(display.locator('code')).toHaveCount(0);
  await expect(display.getByRole('button')).toHaveCount(0);
});

test('copy awaits the host, prevents duplicates, and suppresses stale feedback after rotation', async ({ page }) => {
  const preview = page.getByTestId('site-component-preview');
  await preview.getByRole('checkbox', { name: '延迟完成复制' }).check();
  const copy = preview.getByRole('button', { name: '复制JumpServer 验证码' });
  await copy.focus();
  await page.keyboard.press('Enter');
  await expect(copy).toBeDisabled();
  await expect(preview.getByText('已请求复制 1 次', { exact: true })).toBeVisible();
  await preview.getByRole('button', { name: '轮换示例码' }).click();
  await preview.getByRole('button', { name: '完成复制回调' }).click();
  await expect(copy).toBeEnabled();
  await expect(preview.getByRole('group', { name: 'JumpServer 验证码' }).getByRole('status')).toHaveCount(0);
});

test('copy failure stays local and can be retried successfully', async ({ page }) => {
  const preview = page.getByTestId('site-component-preview');
  const display = preview.getByRole('group', { name: 'JumpServer 验证码' });
  await preview.getByRole('checkbox', { name: '模拟复制失败' }).check();
  await display.getByRole('button').click();
  await expect(display.getByRole('status')).toHaveText('复制失败，请重试');
  await preview.getByRole('checkbox', { name: '模拟复制失败' }).uncheck();
  await display.getByRole('button').click();
  await expect(display.getByRole('status')).toHaveText('已复制');
});

test('locking during a rejected copy keeps the value and feedback hidden', async ({ page }) => {
  const preview = page.getByTestId('site-component-preview');
  await preview.getByRole('checkbox', { name: '延迟完成复制' }).check();
  await preview.getByRole('checkbox', { name: '模拟复制失败' }).check();
  await preview.getByRole('button', { name: '复制JumpServer 验证码' }).click();
  await preview.getByRole('button', { name: '锁定示例码' }).click();
  await preview.getByRole('button', { name: '完成复制回调' }).click();
  const display = preview.getByRole('group', { name: 'JumpServer 验证码' });
  await expect(display).toContainText('解锁后可查看');
  await expect(display.locator('code')).toHaveCount(0);
  await expect(display.getByRole('status')).toHaveCount(0);
});

test('loading and empty states hide the code; disabled copying keeps it readable', async ({ page }) => {
  const preview = page.getByTestId('site-component-preview');
  const display = preview.getByRole('group', { name: 'JumpServer 验证码' });
  await preview.getByRole('checkbox', { name: '正在刷新' }).check();
  await expect(display.locator('code')).toHaveCount(0);
  await expect(display.getByRole('button')).toHaveCount(0);
  await preview.getByRole('checkbox', { name: '正在刷新' }).uncheck();
  await preview.getByRole('checkbox', { name: '空验证码' }).check();
  await expect(display.getByText('暂无验证码', { exact: true })).toBeVisible();
  await preview.getByRole('checkbox', { name: '空验证码' }).uncheck();
  await preview.getByRole('checkbox', { name: '禁用复制' }).check();
  await expect(display.locator('code')).toHaveText('123456');
  await expect(display.getByRole('button')).toBeDisabled();
});

test('unlocking again before an old callback settles does not restore its feedback', async ({ page }) => {
  const preview = page.getByTestId('site-component-preview');
  await preview.getByRole('checkbox', { name: '延迟完成复制' }).check();
  await preview.getByRole('button', { name: '复制JumpServer 验证码' }).click();
  await preview.getByRole('button', { name: '锁定示例码' }).click();
  await preview.getByRole('button', { name: '解锁示例码' }).click();
  await preview.getByRole('button', { name: '完成复制回调' }).click();
  await expect(preview.getByRole('group', { name: 'JumpServer 验证码' }).getByRole('status')).toHaveCount(0);
});

for (const theme of ['dark', 'light']) for (const density of ['compact', 'comfortable']) {
  test(`${theme}/${density}: token height, keyboard copying and narrow containment`, async ({ page }) => {
    if (theme === 'light') await chooseThemeMode(page,'light');
    if (density === 'comfortable') await chooseThemeDensity(page, 'comfortable');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expect(page.locator('html')).toHaveAttribute('data-density', density === 'comfortable' ? '1' : 'compact');
    const preview = page.getByTestId('site-component-preview');
    const display = preview.getByRole('group', { name: 'JumpServer 验证码' });
    const copy = display.getByRole('button');
    await expect.poll(async () => (await copy.boundingBox())!.height).toBe(density === 'compact' ? 24 : 28);
    await copy.focus();
    await page.keyboard.press('Enter');
    await expect(display.getByRole('status')).toHaveText('已复制');
    await page.getByTestId('site-component-preview').screenshot({ path: `.logs/one-time-code/${theme}-${density}.png` });
    await page.setViewportSize({ width: 390, height: 850 });
    const bounds = (await display.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  });
}
