import catalog from '../apps/lab/src/catalog-manifest.json' with { type: 'json' };
import { test, expect } from '@playwright/test';

test('desktop docs scroll each pane independently and keep the header in place', async ({ page }) => {
  await page.setViewportSize({ width: 1450, height: 1000 });
  await page.goto('/docs/components');
  const main = page.getByRole('main');
  const header = page.getByRole('banner');
  const sidebar = page.locator('#docs-sidebar');
  const siteViewport = page.locator('[data-site-scroll] > [data-overlay-viewport]');
  const navigationViewport = sidebar.locator('.docs-nav-scroll > [data-overlay-viewport]');
  await expect(main.getByRole('heading', { name: '组件', exact: true })).toBeVisible();
  const sidebarBox = (await sidebar.boundingBox())!;
  const headerBox = await header.boundingBox();
  expect(sidebarBox.y + sidebarBox.height).toBe(1000);
  await expect(sidebar.getByRole('link', { name: 'llms.txt' })).toHaveCount(0);

  const initialContentScroll = await main.evaluate((node) => node.scrollTop);
  await main.hover({ position: { x: 35, y: 150 } });
  await page.mouse.wheel(0, 600);
  await expect.poll(() => main.evaluate((node) => node.scrollTop)).toBeGreaterThan(initialContentScroll);
  expect(await navigationViewport.evaluate((node) => node.scrollTop)).toBe(0);
  expect(await siteViewport.evaluate((node) => node.scrollTop)).toBe(0);
  expect(await header.boundingBox()).toEqual(headerBox);
  expect(await sidebar.boundingBox()).toEqual(sidebarBox);

  for (const label of [/动作与命令/, /表单与输入/, /选择与调节/])
    await sidebar.getByRole('button', { name: label }).click();
  await navigationViewport.hover({ position: { x: 35, y: 150 } });
  const contentScroll = await main.evaluate((node) => node.scrollTop);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => navigationViewport.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  expect(await main.evaluate((node) => node.scrollTop)).toBe(contentScroll);
  expect(await sidebar.boundingBox()).toEqual(sidebarBox);
});

test('overview, guide and category rows align without stretching the counts', async ({ page }) => {
  await page.setViewportSize({ width: 1303, height: 1253 });
  await page.goto('/docs/components/collapsible');
  const nav = page.getByRole('navigation', { name: '文档导航' });
  const overview = nav.getByRole('link', { name: '组件库', exact: true });
  const guide = nav.getByRole('button', { name: '文档', exact: true });
  const category = nav.getByRole('button', { name: '编辑与开发工具', exact: true });
  const label = category.locator('.docs-nav-label');
  const count = category.locator('.docs-nav-count');
  await expect(category).toBeVisible();
  const labelBox = (await label.boundingBox())!;
  expect((await overview.locator('.docs-nav-label').boundingBox())!.x).toBe(labelBox.x);
  expect((await guide.locator('.docs-nav-label').boundingBox())!.x).toBe(labelBox.x);
  expect(await label.evaluate((node) => node.scrollWidth)).toBeLessThanOrEqual(
    await label.evaluate((node) => node.clientWidth),
  );
  expect((await count.boundingBox())!.width).toBeLessThan(labelBox.width / 4);
  await expect(nav.getByRole('link', { name: 'Collapsible', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('guide links keep their groups and one current page in the compact sidebar', async ({
  page,
}) => {
  await page.goto('/docs/introduction');
  const nav = page.getByRole('navigation', { name: '文档导航' });
  await expect(
    nav.getByRole('list', { name: '开始', exact: true }).getByRole('link').first(),
  ).toHaveText('介绍');
  await expect(nav.getByRole('list', { name: '指南', exact: true })).toBeVisible();
  await expect(nav.getByRole('list', { name: '配方', exact: true })).toBeVisible();
  await expect(nav.locator('.docs-guide-heading')).toHaveText(['开始', '指南', '配方']);
  await expect(nav.getByRole('heading', { name: '开始', exact: true })).toBeVisible();
  await expect(nav.locator('a[aria-current=page]')).toHaveText('介绍');
  await expect(nav.getByRole('button', { name: /动作与命令/ })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await nav.getByRole('link', { name: '安装', exact: true }).press('Enter');
  await expect(page).toHaveURL(/\/docs\/installation$/);
  await expect(nav.locator('a[aria-current=page]')).toHaveText('安装');
});

// Discovery taxonomy is independent of the package that exports a component.
test('purpose categories and content types preserve canonical component routes', async ({
  page,
}) => {
  await page.goto('/docs/components');
  await expect(page.getByRole('group', { name: '内容类型' })).toHaveCount(0);
  await expect(page.locator('.docs-component-link')).toHaveCount(catalog.entries.length);
  await page.goto('/docs/components?category=navigation&q=Breadcrumb');
  await expect(page.locator('.docs-component-link')).toHaveCount(1);
  await page.locator('.docs-component-link').click();
  await expect(page).toHaveURL(/\/docs\/components\/breadcrumb$/);
  const breadcrumb = page.locator('.docs-breadcrumb');
  await expect(breadcrumb.getByRole('link', { name: '组件', exact: true })).toHaveAttribute('href', '/docs/components');
  await expect(breadcrumb.getByRole('link', { name: '导航与菜单', exact: true })).toHaveAttribute('href', '/docs/components?category=navigation');
  await page.goBack();
  await expect(page.getByRole('textbox', { name: '筛选组件' })).toHaveValue('Breadcrumb');
  await expect(page.getByRole('combobox', { name: '用途分类' })).toHaveText('导航与菜单');
});

test('Back returns to the component opened from the directory', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/components');
  const card = page.locator('.docs-component-card[data-component=sidebar]');
  await card.scrollIntoViewIfNeeded();
  const link = card.getByRole('link', { name: 'Sidebar', exact: true });
  await link.click();
  await expect(page).toHaveURL(/\/docs\/components\/sidebar$/);
  await page.goBack();
  await expect(link).toBeInViewport();
  await expect(link).toBeFocused();
});

test('sidebar collapse, search and selection work by keyboard without duplicate routes', async ({
  page,
}) => {
  await page.goto('/docs/components/breadcrumb');
  const collection = page.locator('.docs-collection[data-category=navigation]');
  const summary = collection.locator(':scope > .docs-collection-trigger');
  await summary.focus();
  await summary.press('Enter');
  await expect(summary).toHaveAttribute('aria-expanded', 'false');
  const search = page.getByRole('textbox', { name: '搜索文档与组件' });
  await search.fill('Stepper');
  const nav = page.getByRole('navigation', { name: '文档导航' });
  const stepper = nav.getByRole('link', { name: 'Stepper', exact: true });
  await expect(stepper).toBeVisible();
  await stepper.focus();
  await stepper.press('Enter');
  await expect(page).toHaveURL(/\/docs\/components\/stepper$/);
  await expect(stepper).toHaveAttribute('aria-current', 'page');
  await search.fill('');
  await expect(summary).toHaveAttribute('aria-expanded', 'true');
  const paths = await nav
    .locator('a[href*="/docs/components/"]')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')));
  expect(paths.length).toBe(catalog.entries.length);
  expect(new Set(paths).size).toBe(catalog.entries.length);
  await search.fill('无匹配组件zzzz');
  await expect(nav.getByText('没有匹配的文档或组件。')).toBeVisible();
});

for (const theme of ['dark', 'light']) {
  test(`documentation reading typography and mobile discovery: ${theme}`, async ({ page }) => {
    await page.addInitScript((mode) => localStorage.setItem('ring-theme', mode), theme);
    await page.goto('/docs/components/button');
    await expect(page.locator('#docs-title')).toHaveCSS('font-size', '32px');
    await expect(page.locator('#docs-title')).toHaveCSS('line-height', '44px');
    await expect(page.locator('.docs-description')).toHaveCSS('font-size', '16px');
    await expect(page.locator('.docs-prose')).toHaveCount(1);
    for (const prose of await page.locator('.docs-prose').all())
      await expect(prose).toHaveCSS('font-size', '14px');
    await expect(page.locator('.docs-prose > h2').first()).toHaveCSS('font-size', '20px');
    const article = page.locator('.docs-component-article');
    await expect(article).toBeVisible();
    expect((await article.boundingBox())!.width).toBeLessThanOrEqual(894);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: '文档与组件目录', exact: true }).click();
    const search = page.getByRole('textbox', { name: '搜索文档与组件' });
    await expect(search).toBeVisible();
    await search.fill('Breadcrumb');
    await page
      .getByRole('navigation', { name: '文档导航' })
      .getByRole('link', { name: 'Breadcrumb', exact: true })
      .click();
    await expect(search).not.toBeVisible();
    await expect(page.locator('#docs-title')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });
}
