import { storybookUrl } from './select-option';
import catalog from '../apps/lab/src/catalog-manifest.json' with { type: 'json' };
import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark']) {
  test(`sidebar layers animate and retain accessible navigation: ${theme}`, async ({ page }) => {
    await page.addInitScript(mode => localStorage.setItem('ring-theme', mode), theme);
    await page.goto('/docs/components/code-block');
    const nav = page.getByRole('navigation', { name: '文档导航' });
    const groups = nav.locator('.docs-collection[data-category]');
    await expect(groups).toHaveCount(10);
    expect(await groups.evaluateAll(nodes => nodes.map(n => n.getAttribute('data-category')))).toEqual([
      'actions', 'forms', 'selection', 'navigation', 'layout', 'overlays', 'feedback', 'data', 'content', 'editors',
    ]);
    const categoryCounts = new Map(catalog.collections[0].categories.map((c: any) => [c.id, String(c.count)]));
    expect(
      await groups.evaluateAll((nodes) =>
        nodes.map((node) => node.querySelector('.docs-collection-trigger > :nth-child(3)')?.textContent?.trim()),
      ),
    ).toEqual([
      'actions', 'forms', 'selection', 'navigation', 'layout', 'overlays', 'feedback', 'data', 'content', 'editors',
    ].map((id) => categoryCounts.get(id)));
    const paths = await nav.locator('a[href*="/docs/components/"]').evaluateAll(nodes => nodes.map(n => n.getAttribute('href')));
    expect(paths).toHaveLength(catalog.entries.length);
    expect(new Set(paths).size).toBe(catalog.entries.length);
    const contentLayer = nav.locator('[data-category=content]');
    const trigger = contentLayer.locator('.docs-collection-trigger');
    const content = contentLayer.locator(':scope > [data-slot=collapsible-content]');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link', { name: 'Code Block', exact: true })).toHaveAttribute('aria-current', 'page');
    // Capture actual interpolated geometry on animation frames, rather than just a CSS declaration.
    await content.evaluate(n => {
      (window as any).__foldHeights = [];
      let frames = 0;
      const sample = () => {
        (window as any).__foldHeights.push(n.getBoundingClientRect().height);
        if (++frames < 40) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    const fullHeight = (await content.boundingBox())!.height;
    await trigger.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(content).toBeHidden();
    const samples = await page.evaluate(() => (window as any).__foldHeights as number[]);
    expect(samples.some(h => h > 0 && h < fullHeight - 1)).toBe(true);
    await trigger.press('Space');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link', { name: 'Code Block', exact: true })).toBeVisible();
    await trigger.press('Enter');
    await trigger.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const search = page.getByRole('textbox', { name: '搜索文档与组件' });
    await search.fill('One Time Code');
    const code = nav.getByRole('link', { name: 'One Time Code', exact: true });
    await expect(code).toBeVisible();
    await code.click();
    await expect(page).toHaveURL(/one-time-code$/);
    await search.fill('');
    await expect(nav.locator('[data-category=content] .docs-collection-trigger')).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link', { name: 'One Time Code', exact: true })).toHaveAttribute('aria-current', 'page');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await content.evaluate(n => parseFloat(getComputedStyle(n).transitionDuration))).toBeLessThanOrEqual(0.001);
    await expect(page.locator('details, summary')).toHaveCount(0);
  });
}

test('shared disclosure directory keeps keyboard selection and chart data access', async ({ page }) => {
  await page.goto(`${storybookUrl}/iframe.html?id=复杂-tree-树--disclosure&viewMode=story`);
  const tree = page.getByRole('navigation', { name: '文件目录' });
  const src = tree.getByRole('button', { name: 'src', exact: true });
  await src.press('Enter');
  await expect(src).toHaveAttribute('aria-expanded', 'false');
  await expect(tree.getByRole('button', { name: 'button.tsx', exact: true })).toBeHidden();
  await src.press('Space');
  const file = tree.getByRole('button', { name: 'button.tsx', exact: true });
  await file.press('Enter');
  await expect(file).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/docs/components/chart');
  const stage = page.getByTestId('site-component-preview');
  await stage.getByRole('button', { name: '查看数据表', exact: true }).press('Enter');
  await expect(stage.getByRole('table')).toBeVisible();
  await expect(page.locator('details, summary')).toHaveCount(0);
});
