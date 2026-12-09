import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { chooseThemeMode, chooseThemeDensity } from './theme-menu';
const manifest = JSON.parse(readFileSync('apps/lab/src/catalog-manifest.json', 'utf8')) as {
  entries: Array<{ id: string; collection: string; category: string }>;
};
test.use({ trace: 'off' });
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');

const contexts = [...new Set(manifest.entries.map((entry) => entry.category))].map((category) => ({
  collection: 'components',
  category,
}));
for (const { collection, category } of contexts) {
  test(`every ${collection}${category ? '/' + category : ''} card renders an inert inline component thumbnail`, async ({
    page,
  }) => {
    test.setTimeout(600_000);
    const params = new URLSearchParams();
    if (collection !== 'components') params.set('collection', collection);
    if (category) params.set('category', category);
    await page.goto('/docs/components' + (params.size ? '?' + params : ''));
    const entries = manifest.entries.filter(
      (e) => e.collection === collection && (!category || e.category === category),
    );
    await expect(page.locator('.docs-component-card')).toHaveCount(entries.length);
    let verified = 0;
    for (const entry of entries) {
      const card = page.locator(`.docs-component-card[data-component="${entry.id}"]`);
      await card.scrollIntoViewIfNeeded();
      await expect(card.locator('.component-thumbnail'), entry.id).toHaveAttribute(
        'data-state',
        'ready',
        { timeout: 30_000 },
      );
      const content = card.locator('[data-thumbnail-id]');
      await expect(content, entry.id).toHaveAttribute('data-thumbnail-id', entry.id);
      await expect(content, entry.id).toBeVisible();
      await expect(content, entry.id).toHaveCSS('transform', 'none');
      if (entry.id === 'image-gallery') {
        const image = content.locator('img').first();
        await expect(image).toHaveJSProperty('complete', true);
        await expect(image).toHaveCSS('opacity', '1');
      }
      const geometry = await content.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        const viewport = node.parentElement!.getBoundingClientRect();
        return {
          leadVisible:
            rect.top >= viewport.top - 1 &&
            rect.top < viewport.bottom &&
            rect.left >= viewport.left - 1 &&
            rect.left < viewport.right,
          viewportFits: viewport.right <= innerWidth + 1,
          bottomVisible: rect.bottom <= viewport.bottom + 1,
        };
      });
      expect(geometry, entry.id).toEqual({
        leadVisible: true,
        viewportFits: true,
        bottomVisible: true,
      });
      await expect(card.locator('.docs-component-link')).toHaveCount(1);
      await expect(card.locator('.docs-component-link')).toHaveAttribute(
        'href',
        '/docs/components/' + entry.id,
      );
      await expect.poll(() => page.locator('[data-thumbnail-id]').count()).toBeLessThanOrEqual(18);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        entry.id,
      ).toBe(true);
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(card.locator('.component-thumbnail')).toHaveAttribute('inert', '');
      if (++verified % 50 === 0)
        console.log(`${collection}: ${verified}/${entries.length} thumbnails verified`);
    }
    console.log(
      `${collection}/${category ?? 'all'}: ${verified}/${entries.length} complete thumbnails verified`,
    );
  });
}

test('directory follows sidebar purpose categories and component order', async ({ page }) => {
  await page.goto('/docs/components');
  const sidebar = page.locator('.docs-sidebar .docs-collection[data-category]');
  const directory = page.locator('.docs-directory-layer[data-category]');

  await expect(sidebar).toHaveCount(10);
  await expect(directory).toHaveCount(10);
  const expected = await sidebar.evaluateAll((sections) =>
    sections.map((section) => ({
      id: section.getAttribute('data-category'),
      heading: section.querySelector('.docs-collection-trigger > span')?.textContent ?? null,
      links: Array.from(
        section.querySelectorAll('.docs-category-items > a:not(.docs-category-link)'),
        (link) => link.getAttribute('href'),
      ),
    })),
  );
  expect(expected.map((category) => category.id)).toEqual([
    'actions',
    'forms',
    'selection',
    'navigation',
    'layout',
    'overlays',
    'feedback',
    'data',
    'content',
    'editors',
  ]);
  expect(expected[0].links[0]).toBe('/docs/components/button');
  expect(
    await directory.evaluateAll((sections) =>
      sections.map((section) => ({
        id: section.getAttribute('data-category'),
        heading: section.querySelector('h2')?.textContent ?? null,
        links: Array.from(section.querySelectorAll('.docs-component-link'), (link) =>
          link.getAttribute('href'),
        ),
      })),
    ),
  ).toEqual(expected);

  const filters = page.getByRole('combobox', { name: '用途分类' });
  const expectedFilterLabels = expected.map((category) => category.heading);
  await filters.click();
  await expect(page.getByRole('option')).toHaveText(['全部用途', ...expectedFilterLabels]);
  await page.getByRole('option', { name: '表单与输入', exact: true }).click();
  await expect(page).toHaveURL(/category=forms/);
  await expect(page.locator('.docs-directory-title h1')).toHaveText('表单与输入');
  await expect(directory).toHaveCount(1);
  await expect(directory.locator('h2')).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await filters.click();
  await page.getByRole('option', { name: '数据与集合', exact: true }).click();
  await expect(page).toHaveURL(/category=data/);
  await expect(page.locator('.docs-directory-title h1')).toHaveText('数据与集合');
  await expect(sidebar.locator('[aria-current="location"]')).toHaveText('浏览数据与集合');

  const search = page.getByRole('textbox', { name: '筛选组件' });
  await search.fill('没有此组件12345');
  await expect(page.getByRole('status').filter({ hasText: '0 项' })).toBeVisible();
  await page.getByRole('button', { name: '清除组件搜索' }).click();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(page).toHaveURL(/category=data/);
  await search.fill('没有此组件12345');
  await page.getByRole('button', { name: '清除筛选', exact: true }).click();
  await expect(directory).toHaveCount(10);

  const mobileNav = page.getByRole('button', { name: '文档与组件目录' });
  await mobileNav.click();
  const mobileDirectory = page.getByRole('dialog', { name: '站点目录' });
  await expect(mobileDirectory).toBeVisible();
  await mobileDirectory.getByRole('textbox', { name: '搜索文档与组件' }).press('Escape');
  await expect(mobileDirectory).toBeHidden();
  await expect(mobileNav).toHaveAttribute('aria-expanded', 'false');
  await expect(mobileNav).toBeFocused();
});

test('gallery has three component columns and recycles distant previews', async ({ page }) => {
  await page.setViewportSize({ width: 1450, height: 1080 });
  await page.goto('/docs/components');
  const first = page.locator('.docs-component-card').nth(0),
    second = page.locator('.docs-component-card').nth(1),
    third = page.locator('.docs-component-card').nth(2);
  await expect(page.locator('.docs-component-card')).toHaveCount(
    manifest.entries.filter((e) => e.collection === 'components').length,
  );
  await expect(first.locator('.component-thumbnail')).toHaveAttribute('data-state', 'ready', {
    timeout: 30000,
  });
  const boxes = await Promise.all([first.boundingBox(), second.boundingBox(), third.boundingBox()]);
  expect(Math.max(...boxes.map((b) => b!.y)) - Math.min(...boxes.map((b) => b!.y))).toBeLessThan(1);
  await page.locator('.docs-component-card').last().scrollIntoViewIfNeeded();
  await expect(first.locator('[data-thumbnail-id]')).toHaveCount(0);
});

test('first viewport reveals previews together at the size of their cards', async ({ page }) => {
  await page.setViewportSize({ width: 1450, height: 1080 });
  await page.addInitScript(() => {
    const observed = new Set<number>();
    new MutationObserver(() => {
      const count = document.querySelectorAll('.component-thumbnail[data-state=ready]').length;
      if (count > 0) {
        observed.add(count);
        document.documentElement.dataset.revealedCounts = [...observed].join(',');
      }
    }).observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-state'],
    });
  });
  await page.goto('/docs/components?category=actions');
  const cards = page.locator('.docs-component-card');
  const first = cards.first();
  const total = manifest.entries.filter((entry) => entry.category === 'actions').length;
  await expect(cards).toHaveCount(total);
  await expect(page.locator('.component-thumbnail[data-state=ready]')).toHaveCount(total);
  await expect(page.locator('html')).toHaveAttribute('data-revealed-counts', String(total));
  await expect(page.locator('iframe')).toHaveCount(0);
  const thumb = first.locator('.component-thumbnail');
  const sample = thumb.locator('[data-slot="button"]').first();
  await expect(sample).toBeVisible();
  const sampleInside = await sample.evaluate(node => {
    const view = node.closest('.thumbnail-viewport')!.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    return box.top >= view.top && box.bottom <= view.bottom;
  });
  expect(sampleInside).toBe(true);
});

test('inline previews leave host focus and shortcuts with the page', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (...args) {
      if (this.closest('.component-thumbnail'))
        document.documentElement.dataset.thumbnailScroll = 'true';
      return original.apply(this, args);
    };
  });
  await page.goto('/docs/components?collection=all&q=Date');
  const input = page.getByRole('textbox', { name: '筛选组件' });
  await input.focus();
  await expect(
    page.locator('.docs-component-card').first().locator('.component-thumbnail'),
  ).toHaveAttribute('data-state', 'ready');
  await expect(input).toBeFocused();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.docs-component-link :is(a, button)')).toHaveCount(0);
  await input.fill('Sidebar');
  await expect(
    page.locator('.docs-component-card[data-component=sidebar] [data-thumbnail-id]'),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'b', ctrlKey: true, cancelable: true }),
      ),
    ),
  ).toBe(true);
  await expect(input).toBeFocused();
  await input.fill('Transfer');
  await expect(
    page.locator('.docs-component-card[data-component=transfer] [data-thumbnail-id]'),
  ).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-thumbnail-scroll', 'true');
  await input.fill('OneTimeCode');
  const card = page.locator('.docs-component-card');
  await expect(card).toHaveCount(1);
  await expect(card.locator('.component-thumbnail')).toHaveAttribute('data-state', 'ready');
  await card.getByRole('link', { name: 'One Time Code' }).press('Enter');
  await expect(page).toHaveURL(/\/docs\/components\/one-time-code$/);
  await expect(page.getByTestId('site-component-preview')).toBeVisible();
});

for (const mode of ['dark', 'light'] as const) {
  test(`thumbnail theme, density, accessibility and mobile layout: ${mode}`, async ({ page }) => {
    await page.goto('/docs/components?category=actions');
    await chooseThemeMode(page, mode);
    await chooseThemeDensity(page, 'comfortable');
    const card = page.locator('.docs-component-card[data-component=button]');
    await expect(card.locator('.component-thumbnail')).toHaveAttribute('data-state', 'ready');
    await expect(page.locator('html')).toHaveAttribute('data-theme', mode);
    await expect(page.locator('html')).toHaveAttribute('data-density', '1');
    const button = card.locator('.component-thumbnail [data-rui-button]').filter({ hasText: '保存更改' });
    const geometry = await button.evaluate(element => {
      const scale = Number(getComputedStyle(element).getPropertyValue('--gallery-control-scale'));
      return { scale, height: element.getBoundingClientRect().height };
    });
    expect(geometry.scale).toBeGreaterThan(0);
    expect(geometry.scale).toBeLessThan(1);
    expect(geometry.height).toBeCloseTo(36 * geometry.scale, 1);
    await page.addScriptTag({ content: axe });
    const violations = await page.evaluate(async () =>
      (
        await (window as any).axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
        })
      ).violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => n.target) })),
    );
    expect(violations).toEqual([]);
    await page.screenshot({ path: `.logs/gallery-buttons-${mode}.png` });
    await page.setViewportSize({ width: 390, height: 844 });
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator('.component-thumbnail')).toHaveAttribute('data-state', 'ready');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: `.logs/gallery-mobile-${mode}.png` });
  });
}
