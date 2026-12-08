import { test, expect, type Locator } from '@playwright/test';

const demoSource = 'export const workspace = {\n  name: "个人工作区",\n  density: "compact",\n};';

async function expectReadableHighlight(pre: Locator, source: string, valueToken = 'string') {
  await expect(pre.locator('code')).toHaveAttribute('data-highlighted', 'true');
  expect(await pre.textContent()).toBe(source);
  const keyword = pre.locator('.token.keyword').first();
  const value = pre.locator('.token.' + valueToken).first();
  await expect(keyword).toBeVisible();
  await expect(value).toBeVisible();
  const colors = await pre.evaluate((element, valueToken) => {
    const keyword = element.querySelector('.token.keyword')!;
    const value = element.querySelector('.token.' + valueToken)!;
    return [element, keyword, value].map(node => getComputedStyle(node).color);
  }, valueToken);
  // Token spans alone are insufficient: categories must actually render differently.
  expect(new Set(colors).size).toBe(3);
}

for (const theme of ['dark', 'light']) for (const density of ['compact', 'comfortable']) {
  test(`${theme}/${density}: code and embedded Markdown show syntax colors without changing source or copy`, async ({ page }) => {
    await page.addInitScript(({ theme, density }) => {
      localStorage.setItem('ring-theme', theme);
      localStorage.setItem('ring-density', density);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (source: string) => { (window as Window & { copiedSource?: string }).copiedSource = source; } },
      });
    }, { theme, density });
    await page.goto('/docs/components/code-block');
    const code = page.getByTestId('site-component-preview').getByLabel('workspace.ts代码', { exact: true });
    await expectReadableHighlight(code, demoSource);
    await page.getByTestId('site-component-preview').getByRole('button', { name: '复制代码', exact: true }).click();
    await expect(page.getByTestId('site-component-preview').getByRole('button', { name: '代码已复制', exact: true })).toBeVisible();
    expect(await page.evaluate(() => (window as Window & { copiedSource?: string }).copiedSource)).toBe(demoSource);
    await page.keyboard.press('Tab');
    await expect(code).toBeFocused();
    expect(await code.evaluate(element => element.matches(':focus-visible'))).toBe(true);

    await page.goto('/docs/components/markdown-content');
    const markdown = page.getByTestId('site-component-preview').locator('[data-slot="markdown-content"]');
    const markdownSource = 'export const density = 0.63;';
    await expectReadableHighlight(markdown.getByLabel('ts代码'), markdownSource, 'number');
    await markdown.getByRole('button', { name: '复制代码', exact: true }).click();
    expect(await page.evaluate(() => (window as Window & { copiedSource?: string }).copiedSource)).toBe(markdownSource);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
