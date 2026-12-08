import { storybookUrl } from './select-option';
import { scanAccessibility } from './helpers/accessibility';
import { setStorySwitch } from './helpers/storybook';
import { expect, test, type Page } from '@playwright/test';

async function open(page: Page, family: 'multiple' | 'remote-multiple', story: string, label: string, globals = 'theme:dark;density:compact') {
  await page.goto(`${storybookUrl}/iframe.html?id=基础-combobox--${family}-${story}&viewMode=story&globals=${globals}`);
  const input = page.getByRole('combobox', { name: label, exact: true });
  await expect(input).toBeVisible({ timeout: 15_000 });
  await input.click();
  await expect(page.locator('[data-slot="combobox-list"][data-virtual="true"]')).toBeVisible({ timeout: 15_000 });
  return input;
}

test('fifty thousand options keep the popup DOM bounded and position the selected item', async ({ page }) => {
  const input = await open(page, 'multiple', 'virtual-large', '工作区资源');
  const rendered = page.getByRole('option');
  expect(await rendered.count()).toBeLessThan(30);
  await expect(page.getByRole('option', { name: /资源 25001/ })).toBeVisible();
  const activeId = await input.getAttribute('aria-activedescendant');
  expect(activeId).toBeTruthy();
  await expect(page.locator(`#${activeId}`)).toHaveCount(1);
  expect(await page.locator('[data-slot="combobox-list"]').evaluate(element => element.scrollTop)).toBeGreaterThan(100_000);
});

test('keyboard highlight scrolls the virtual window before selection', async ({ page }) => {
  const input = await open(page, 'multiple', 'virtual-large', '工作区资源');
  await input.press('ArrowDown');
  await expect(page.getByRole('option', { name: /资源 25002/ })).toBeVisible();
  const activeId = await input.getAttribute('aria-activedescendant');
  await expect(page.locator(`#${activeId}`)).toContainText('资源 25002');
  await input.press('Enter');
  await expect(page.locator('[data-slot="combobox-chip"]').getByText('资源 25002', { exact: true })).toBeVisible();
});

test('dynamic descriptions and virtual group headers are measured at different heights', async ({ page }) => {
  await open(page, 'multiple', 'virtual-variable-rows', '工作区资源');
  await expect(page.locator('[data-slot="combobox-virtual-group"]').first()).toBeVisible();
  const heights = await page.getByRole('option').evaluateAll(elements => [...new Set(elements.map(element => Math.round(element.getBoundingClientRect().height)))]);
  expect(heights.length).toBeGreaterThan(1);
  expect(Math.max(...heights)).toBeGreaterThan(Math.min(...heights));
});

test('range callback follows the popup scroll window', async ({ page }) => {
  await open(page, 'multiple', 'virtual-range', '工作区资源');
  const output = page.getByTestId('virtual-range');
  await expect(output).not.toContainText('尚未测量');
  const before = await output.textContent();
  await page.locator('[data-slot="combobox-list"]').evaluate(element => { element.scrollTop += 20_000; element.dispatchEvent(new Event('scroll')); });
  await expect(output).not.toHaveText(before ?? '');
});

test('remote pagination retains a selected chip outside loaded pages', async ({ page }) => {
  await open(page, 'remote-multiple', 'virtual-remote-pages', '远程资源');
  await expect(page.locator('[data-slot="combobox-chip"]').getByText('远程资源 181', { exact: true })).toBeVisible();
  await expect(page.getByTestId('remote-value')).toContainText('remote-180');
  expect(await page.getByRole('option').count()).toBeLessThan(30);
});

test('approaching the virtual range end appends the next remote page', async ({ page }) => {
  await open(page, 'remote-multiple', 'virtual-remote-pages', '远程资源');
  const list = page.locator('[data-slot="combobox-list"]');
  await list.evaluate(element => { element.scrollTop = element.scrollHeight; element.dispatchEvent(new Event('scroll')); });
  await expect(page.getByText('正在加载更多…', { exact: true })).toBeVisible();
  await expect(page.getByRole('option', { name: /远程资源 041/ })).toBeVisible();
  expect(await page.getByRole('option').count()).toBeLessThan(30);
});

test('changing the query cancels a pending page and rejects its stale results', async ({ page }) => {
  const input = await open(page, 'remote-multiple', 'virtual-remote-pages', '远程资源');
  const list = page.locator('[data-slot="combobox-list"]');
  await list.evaluate(element => { element.scrollTop = element.scrollHeight; element.dispatchEvent(new Event('scroll')); });
  await expect(page.getByText('正在加载更多…', { exact: true })).toBeVisible();
  await input.fill('220');
  await expect(page.getByRole('option', { name: /远程资源 221/ })).toBeVisible();
  await page.waitForTimeout(120);
  await expect(page.getByRole('option', { name: /远程资源 041/ })).toHaveCount(0);
  await expect(page.locator('[data-slot="combobox-chip"]').getByText('远程资源 181', { exact: true })).toBeVisible();
});

test('incremental load failure stays in the popup with a retry action', async ({ page }) => {
  await open(page, 'remote-multiple', 'virtual-load-failure', '远程资源');
  // Loading the next page begins near the end, not merely when the menu opens.
  await page.locator('[data-slot="combobox-list"][data-virtual="true"]').evaluate(element => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(page.getByRole('alert')).toHaveText('无法加载下一页');
  await expect(page.getByRole('button', { name: '重试加载' })).toBeVisible();
  await page.getByRole('button', { name: '重试加载' }).click();
  await expect(page.getByText('正在加载更多…', { exact: true })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveText('无法加载下一页');
});

test('virtual popup stays anchored after a distant scroll', async ({ page }) => {
  await page.setViewportSize({ width: 560, height: 720 });
  await open(page, 'multiple', 'virtual-large', '工作区资源');
  const list = page.locator('[data-slot="combobox-list"]');
  await list.evaluate(element => { element.scrollTop = element.scrollHeight; });
  await expect(page.getByRole('option', { name: /资源 50000/ })).toBeVisible();
  await expect.poll(() => page.evaluate(() => {
    const input = document.querySelector('[data-slot="combobox-chips"]')!.getBoundingClientRect();
    const popup = document.querySelector('[data-slot="combobox-content"]')!.getBoundingClientRect();
    return Math.max(Math.abs(input.left - popup.left), Math.abs(input.width - popup.width));
  })).toBeLessThan(2);
  const popup = await page.locator('[data-slot="combobox-content"]').boundingBox();
  expect(popup!.x + popup!.width).toBeLessThanOrEqual(560);
});

test('both Playgrounds toggle virtual mode and overscan without leaving the Story', async ({ page }) => {
  for (const family of ['multiple', 'remote-multiple']) {
    await page.goto(`${storybookUrl}/?path=/story/基础-combobox--${family}-playground`);
    const frame = page.frameLocator('#storybook-preview-iframe');
    await expect(frame.locator('[data-slot$="multi-select"]')).toBeVisible({ timeout: 15_000 });
    await page.getByRole('tab', { name: /^Controls/ }).click();
    const path = new URL(page.url()).searchParams.get('path');
    await setStorySwitch(page, 'virtual', true);
    await frame.getByRole('combobox', { name: family === 'multiple' ? '项目技术栈' : '异步选择技术栈' }).click();
    await expect(frame.locator('[data-slot="combobox-list"][data-virtual="true"]')).toBeVisible();
    await page.locator('[id="control-virtualOverscan"]').fill('8');
    await page.locator('[id="control-virtualOverscan"]').press('Enter');
    expect(new URL(page.url()).searchParams.get('path')).toBe(path);
  }
});

for (const theme of ['dark', 'light']) for (const density of ['compact', 'comfortable']) test(`${theme}/${density}: virtual popup measures rows, passes axe and fits narrow screens`, async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 680 });
  await open(page, 'multiple', 'virtual-variable-rows', '工作区资源', `theme:${theme};density:${density}`);
  expect(await page.getByRole('option').count()).toBeLessThan(30);
  expect(await scanAccessibility(page, { rules: { region: { enabled: false } } })).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `.logs/multi-select-virtual/${theme}-${density}.png`, fullPage: true });
});
