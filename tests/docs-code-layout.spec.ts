import { storybookUrl } from './select-option';
import { expect, test, type Page } from '@playwright/test';

async function documentation(page: Page, theme = 'dark', density = 'compact') {
  await page.addInitScript(
    ({ theme, density }) => {
      localStorage.setItem('ring-theme', theme);
      localStorage.setItem('ring-density', density);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            (window as any).copiedDoc = text;
          },
        },
      });
    },
    { theme, density },
  );
  await page.goto('/docs/components/code-block');
  await expect(page.getByRole('heading', { name: 'Code Block', exact: true })).toBeVisible();
  return page.locator('.docs-prose');
}

for (const theme of ['dark', 'light'])
  for (const density of ['compact', 'comfortable']) {
    test(`${theme}/${density}: component definition has readable code, deliberate spacing and real API groups`, async ({
      page,
    }) => {
      const prose = await documentation(page, theme, density);
      const table = prose.getByRole('table');
      await expect(table.getByRole('columnheader')).toHaveText(['属性', '类型', '默认值', '用途']);
      await expect(table.getByRole('row', { name: /^lineNumbers/ })).toContainText('boolean');
      const code = prose.locator('[data-slot="code-block"][data-variant="default"]');
      await expect(
        code.locator('.rui-code-header').getByText('example.tsx', { exact: true }),
      ).toBeVisible();
      await expect(code.locator('[data-slot="code-content"]')).toHaveAttribute(
        'data-highlighted',
        'true',
      );
      await expect(code.locator('pre')).toHaveAttribute('data-line-numbers', 'true');
      expect(await code.locator('pre').textContent()).toBe(
        await code.locator('code').textContent(),
      );
      await expect(code.locator('.rui-code-line-number').first()).toHaveAttribute('aria-hidden', 'true');
      const metrics = await prose.evaluate((root) => {
        const pre = root.querySelector('[data-variant="default"] pre')!;
        const header = root.querySelector('[data-variant="default"] .rui-code-header')!;
        const codeBlock = pre.closest('.rui-markdown-code-block') as HTMLElement;
        const next = codeBlock.nextElementSibling!;
        const viewport = root
          .closest('.site-page')!
          .parentElement!.closest('[data-overlay-viewport]')!;
        const td = root.querySelector('td')!;
        const style = getComputedStyle(pre),
          rootStyle = getComputedStyle(root);
        const textEl = pre.querySelector('.rui-code-line-text') as HTMLElement | null;
        const numEl = pre.querySelector('.rui-code-line-number') as HTMLElement | null;
        const preBox = pre.getBoundingClientRect();
        return {
          codeColor: style.color,
          bodyColor: rootStyle.color,
          foreground: getComputedStyle(document.querySelector('.docs-article > h1')!).color,
          font: parseFloat(style.fontSize),
          family: getComputedStyle(pre.querySelector('code')!).fontFamily,
          bodyFamily: rootStyle.fontFamily,
          line: parseFloat(style.lineHeight),
          x: textEl ? textEl.getBoundingClientRect().left - preBox.left : parseFloat(style.paddingLeft),
          numberRight: numEl ? numEl.getBoundingClientRect().right - preBox.left : 0,
          y: parseFloat(style.paddingTop),
          header: header.getBoundingClientRect().height,
          codeGap: next.getBoundingClientRect().top - codeBlock.getBoundingClientRect().bottom,
          cellX: parseFloat(getComputedStyle(td).paddingLeft),
          cellY: parseFloat(getComputedStyle(td).paddingTop),
          pageFits: viewport.scrollWidth <= viewport.clientWidth + 1,
        };
      });
      expect(metrics.codeColor).toBe(metrics.foreground);
      expect(metrics.codeColor).not.toBe(metrics.bodyColor);
      expect(metrics.font).toBe(12.5);
      expect(metrics.family).not.toBe(metrics.bodyFamily);
      expect(metrics.line).toBe(21);
      expect(metrics.header).toBeCloseTo(density === 'compact' ? 32 : 36, 1);
      expect(metrics.x).toBeGreaterThanOrEqual(density === 'compact' ? 56 : 60);
      expect(metrics.numberRight).toBeLessThanOrEqual(metrics.x + 0.5);
      expect(metrics.y).toBe(density === 'compact' ? 14 : 18);
      expect(metrics.codeGap).toBeGreaterThanOrEqual(15);
      expect(metrics.cellX).toBe(14);
      expect(metrics.cellY).toBe(12);
      expect(metrics.pageFits).toBe(true);
    });
  }

test('package manager tab keyboard changes the exact displayed and copied command without layout shift', async ({
  page,
}) => {
  await documentation(page);
  await page.goto('/docs/installation');
  const prose = page.locator('.docs-prose');
  const block = prose.locator('[data-variant="command"]').first();
  await expect(block).toBeVisible();
  const initial = await block.boundingBox();
  await block.getByRole('tab', { name: 'npm', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(block.getByRole('tab', { name: 'pnpm', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(block.locator('pre')).toHaveText('pnpm add @ringkits/ui @ringkits/tokens');
  await block.getByRole('button', { name: '复制代码' }).click();
  await expect
    .poll(() => page.evaluate(() => (window as any).copiedDoc))
    .toBe('pnpm add @ringkits/ui @ringkits/tokens');
  await expect(block.getByRole('button', { name: '代码已复制' })).toBeVisible();
  expect((await block.boundingBox())!.height).toBeCloseTo(initial!.height, 1);
  await block.getByRole('tab', { name: 'bun', exact: true }).click();
  await expect(block.locator('pre')).toHaveText('bun add @ringkits/ui @ringkits/tokens');
  await block.getByRole('button', { name: '复制代码' }).click();
  await expect
    .poll(() => page.evaluate(() => (window as any).copiedDoc))
    .toBe('bun add @ringkits/ui @ringkits/tokens');
  await page.goto('/docs/components/code-block');
  const usage = prose.locator('[data-slot="code-block"][data-variant="default"]');
  const source = await usage.locator('code').textContent();
  await usage.getByRole('button', { name: '复制代码' }).click();
  await expect.poll(() => page.evaluate(() => (window as any).copiedDoc)).toBe(source);
});

test('narrow documentation confines code and API scrolling without widening the page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const prose = await documentation(page);
  const table = prose.locator('[data-slot="markdown-table-scroll"]').first();
  await table.focus();
  await expect(table).toBeFocused();
  await page.goto('/docs/components/input-mask');
  const code = page.locator('.docs-prose [data-variant="default"] pre');
  await code.focus();
  await expect(code).toBeFocused();
  expect(await code.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );

  await page.goto('/docs/components/collapsible#api');
  const api = page.getByRole('region', { name: 'API', exact: true });
  const typeTable = api.getByRole('region', { name: '横向滚动 · 属性' }).first();
  await typeTable.focus();
  await expect(typeTable).toBeFocused();
  expect(await typeTable.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(true);
  await typeTable.press('ArrowRight');
  await expect.poll(() => typeTable.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('shared CodeBlock allows long lines to scroll without changing the source', async ({
  page,
}) => {
  await page.goto(
    `${storybookUrl}/iframe.html?id=content-codeblock--long-lines&viewMode=story&globals=theme:dark;density:compact`,
  );
  const code = page.getByLabel('workspace.ts代码');
  await expect(code).toBeVisible();
  await code.focus();
  await expect(code).toBeFocused();
  expect(await code.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(true);
  const source = await code.textContent();
  expect(source).toContain('very-long-module-name');
  await expect(await code.locator('code').textContent()).toBe(source);
});
