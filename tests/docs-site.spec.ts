import { expect, test } from '@playwright/test';

test('docs introduction, navigation and markdown mirror', async ({ page, request }) => {
  await page.goto('/docs/introduction');
  await expect(page.getByRole('heading', { level: 1, name: '介绍' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: '文档导航' }).getByRole('link', { name: '安装', exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: '文档导航' }).getByRole('link', { name: '安装', exact: true }).click();
  await expect(page).toHaveURL(/\/docs\/installation\/?$/);
  await expect(page.getByRole('heading', { level: 1, name: '安装' })).toBeVisible();
  const markdown = await request.get('/docs/installation.md');
  expect(markdown.ok()).toBeTruthy();
  expect(markdown.headers()['content-type']).toMatch(/markdown|plain/);
  expect(await markdown.text()).toContain('npm install @ringkits/ui @ringkits/tokens');
});

test('theming and using-with-AI pages expose llms endpoints', async ({ page, request }) => {
  await page.goto('/docs/theming');
  await expect(page.getByRole('heading', { level: 1, name: '主题' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /全局圆角/ })).toBeVisible();
  await page.goto('/docs/ai');
  await expect(page.getByRole('heading', { level: 1, name: '与 AI 协作' })).toBeVisible();
  const index = await request.get('/llms.txt');
  expect(index.ok()).toBeTruthy();
  const listing = await index.text();
  expect(listing).toMatch(/^# Ring UI\r?\n/);
  expect(listing).toContain('/docs/installation.md');
  expect(listing).toContain('/docs/components/button.md');
  const full = await request.get('/llms-full.txt');
  expect(full.ok()).toBeTruthy();
  const dump = await full.text();
  expect(dump).toContain('# 安装');
  expect(dump).toContain('# Button');
  expect(dump).not.toMatch(/https?:\/\/(?:127\.0\.0\.1|localhost):5173\/\?layer=/);
});

test('an incomplete URL escape in a fragment leaves the article usable', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/docs/installation#%');
  await expect(page.getByRole('heading', { level: 1, name: '安装' })).toBeVisible();
  expect(errors).toEqual([]);
});

for (const [width, theme] of [[1440, 'dark'], [390, 'light']] as const) {
  test(`floating article navigation follows the reader viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript((mode) => localStorage.setItem('ring-theme', mode), theme);
    await page.goto('/docs/theming');

    const trigger = page.getByRole('button', { name: /^本页目录/ });
    const top = page.getByRole('button', { name: '返回顶部', exact: true });
    const viewport = page.locator(width === 1440 ? '.docs-main' : '[data-site-scroll] > [data-overlay-viewport]');
    await expect(trigger).toBeVisible();
    await expect(top).toBeHidden();
    await viewport.evaluate((node) => node.scrollTo(0, node.scrollHeight));
    await expect(top).toBeVisible();

    await trigger.press('Enter');
    const outline = page.getByRole('navigation', { name: '本页目录', exact: true });
    const active = outline.getByRole('link', { name: '密度', exact: true });
    await expect(active).toHaveAttribute('aria-current', 'location');
    await expect(active).toBeFocused();
    const bounds = (await outline.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);

    await page.keyboard.press('Escape');
    await expect(outline).toBeHidden();
    await expect(trigger).toBeFocused();

    await trigger.press('Enter');
    await outline.getByRole('link', { name: 'createTheme 预设', exact: true }).press('Enter');
    await expect(outline).toBeHidden();
    await expect(page.getByRole('heading', { name: 'createTheme 预设', exact: true })).toBeFocused();
    await expect.poll(() => page.evaluate(() => decodeURIComponent(location.hash))).toBe('#createtheme-预设');

    await top.press('Space');
    await expect.poll(() => viewport.evaluate((node) => node.scrollTop)).toBe(0);
    await expect(page.locator('#docs-title')).toBeFocused();
    await expect(top).toBeHidden();
  });
}

test('article navigation loads the requested content and can retry a failed request', async ({ page }) => {
  const resources: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/content.json')) resources.push(path);
  });
  const route = '**/docs/installation/content.json';
  await page.route(route, (request) => request.fulfill({ status: 503 }));
  await page.goto('/docs/introduction');
  await expect(page.getByRole('heading', { name: '介绍', level: 1 })).toBeVisible();
  expect([...new Set(resources)]).toEqual(['/docs/introduction/content.json']);
  await page.getByRole('navigation', { name: '文档导航' }).getByRole('link', { name: '安装', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('文档加载失败');
  await page.unroute(route);
  await page.getByRole('button', { name: '重试', exact: true }).click();
  await expect(page.getByRole('heading', { name: '安装', level: 1 })).toBeVisible();
  expect([...new Set(resources)]).toEqual(['/docs/introduction/content.json', '/docs/installation/content.json']);
});
