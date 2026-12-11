import catalog from '../apps/lab/src/catalog-manifest.json' with { type: 'json' };
import { test, expect } from '@playwright/test';

test('static-host directory URLs retain working document pages', async ({ page }) => {
  await page.goto('/docs/installation/');
  await expect(page.locator('#docs-title')).toHaveText('安装');
  await page.goto('/docs/components/button/');
  await expect(page.locator('#docs-title')).toHaveText('Button');
  await expect(
    page
      .getByTestId('site-component-preview')
      .getByRole('button', { name: '保存更改', exact: true }),
  ).toBeVisible();
});

test('one React Router application owns links and browser history', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    (window as any).__routerDocument = 'same-document';
  });
  await page
    .getByRole('navigation', { name: '主导航' })
    .getByRole('link', { name: '组件', exact: true })
    .click();
  await expect(page).toHaveURL(/\/docs\/components$/);
  await page
    .locator('.docs-guide-collection > .docs-collection-trigger')
    .filter({ hasText: '文档' })
    .first()
    .click();
  const navigation = page.getByRole('navigation', { name: '文档导航' });
  await navigation.getByRole('link', { name: '安装', exact: true }).click();
  await expect(page.getByRole('heading', { name: '安装', level: 1 })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: '组件', level: 1 })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { name: '安装', level: 1 })).toBeVisible();
  expect(await page.evaluate(() => (window as any).__routerDocument)).toBe('same-document');
  await expect(page.getByRole('navigation', { name: '主导航' }).getByRole('link')).toHaveCount(4);
});

test('component directory filters and opens the unified preview, source and documentation', async ({
  page,
  request,
}) => {
  await page.goto('/docs/components');
  await expect(page.getByRole('heading', { name: '组件', level: 1 })).toBeVisible();
  await expect(page.locator('.docs-component-link')).toHaveCount(catalog.entries.length);
  await page.getByRole('combobox', { name: '用途分类' }).click();
  await page.getByRole('option', { name: '动作与命令', exact: true }).click();
  await expect(page.locator('.docs-component-link')).toHaveCount(6);
  await expect(page).toHaveURL(/category=actions/);
  await page.getByRole('textbox', { name: '筛选组件' }).fill('Button');
  await page.locator('.docs-component-link[href$="/button"]').click();
  await expect(page).toHaveURL(/\/docs\/components\/button$/);
  const preview = page.getByTestId('site-component-preview');
  await expect(preview.getByRole('button', { name: '保存更改', exact: true })).toHaveCSS(
    'height',
    '32px',
  );
  await preview.getByRole('tab', { name: '源码', exact: true }).click();
  await expect(preview.locator('[data-slot=code-content]')).toContainText('function ButtonDemo');
  const markdown = await request.get('/docs/components/button.md');
  expect(markdown.ok()).toBeTruthy();
  expect(await markdown.text()).toContain('@ringkits/ui/basic');
  await expect(page.locator('a a, button button')).toHaveCount(0);
});

test('obsolete destinations have no compatibility redirects', async ({ page }) => {
  for (const path of [
    '/overview',
    '/gallery',
    '/gallery/button',
    '/components/button',
    '/theme-guide',
    '/examples',
    '/templates/nanchuang/dashboard',
    '/unknown-page',
    '/docs/components/affect-button',
  ]) {
    await page.goto(path);
    await expect(
      page.getByRole('heading', {
        name: path.startsWith('/docs/') ? '没有这一页' : '页面不存在',
        level: 1,
      }),
    ).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(path);
  }
});

test('component resources copy documentation and expose clear outlined links', async ({
  page,
  request,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          (window as any).__copiedDocument = text;
        },
      },
    });
  });
  await page.goto('/docs/components/code-block');
  const resources = page.getByRole('navigation', { name: '开发资源' });
  await expect(resources.getByRole('button', { name: '复制文档', exact: true })).toBeVisible();
  await expect(resources.getByRole('link')).toHaveText(['查看源码', 'Storybook']);
  await expect(resources.getByRole('link', { name: '查看源码' })).toHaveAttribute(
    'href',
    /github\.com\/ringkits\/ui\/blob\/main\//,
  );
  await expect(resources.getByRole('link', { name: 'Storybook' })).toHaveAttribute(
    'href',
    /path=\/story\//,
  );
  for (const action of await resources.locator('button, a').all()) {
    await expect(action).toHaveCSS('border-top-style', 'solid');
    await expect(action).toHaveCSS('border-top-width', '1px');
    await expect(action).toHaveCSS(
      'border-top-color',
      await resources
        .getByRole('button', { name: '复制文档', exact: true })
        .evaluate((node) => getComputedStyle(node).borderTopColor),
    );
  }
  await expect(page.getByRole('region', { name: '检查记录' })).toHaveCount(0);
  await expect(page.getByText('导入入口：', { exact: false })).toHaveCount(0);
  const expected = await request.get('/docs/components/code-block.md');
  expect(expected.ok()).toBeTruthy();
  await resources.getByRole('button', { name: '复制文档', exact: true }).click();
  await expect(resources.getByRole('button', { name: '已复制', exact: true })).toBeVisible();
  expect(await page.evaluate(() => (window as any).__copiedDocument)).toBe(await expected.text());
  await page.reload();
  await expect(resources.getByRole('button', { name: '复制文档', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: '检查记录' })).toHaveCount(0);
});

test('documentation tree and AI outputs use the same component source', async ({
  page,
  request,
}) => {
  await page.goto('/docs/site-map');
  await expect(page.getByRole('heading', { name: '页面与功能树', level: 1 })).toBeVisible();
  for (const path of [
    '/llms.txt',
    '/llms-full.txt',
    '/docs/site-map.md',
    '/docs/installation.md',
  ]) {
    const response = await request.get(path);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()['content-type']).toMatch(/text/);
  }
  const index = await (await request.get('/llms.txt')).text();
  expect(index).toContain('/docs/components/button.md');
  expect(index).not.toContain('/docs/components/affect-button.md');
  expect(index).toContain('/docs/site-map.md');
});

for (const theme of ['dark', 'light'])
  for (const density of ['compact', 'comfortable']) {
    test(`unified component page keeps theme, density and source: ${theme}/${density}`, async ({
      page,
    }) => {
      await page.addInitScript(
        ({ theme, density }) => {
          localStorage.setItem('ring-theme', theme);
          localStorage.setItem('ring-density', density);
        },
        { theme, density },
      );
      await page.goto('/docs/components/button');
      const preview = page.getByTestId('site-component-preview').getByRole('tabpanel', { name: '预览' });
      await expect(preview.getByRole('button', { name: '保存更改', exact: true })).toHaveCSS(
        'height',
        density === 'compact' ? '32px' : '36px',
      );
      await preview.getByRole('button', { name: '保存更改', exact: true }).click();
      await expect(preview.getByText('已保存 1 次')).toBeVisible();
      await preview.getByRole('button', { name: '重置', exact: true }).click();
      await expect(preview.getByText('已保存 1 次')).toHaveCount(0);
      await page.screenshot({
        path: `.logs/unified-component-${theme}-${density}.png`,
        fullPage: true,
      });
    });
  }

test('Dashboard navigates without losing reply state and exposes team settings', async ({
  page,
}) => {
  await page.goto('/templates/dashboard/inbox');
  await page.getByRole('textbox', { name: '回复', exact: true }).fill('这份回复保留在本地。');
  await page.getByRole('button', { name: '发送', exact: true }).click();
  await page.getByRole('link', { name: '客户', exact: true }).click();
  await expect(page.getByRole('heading', { name: '客户', level: 1 })).toBeVisible();
  await page.goBack();
  await expect(page.getByText(/这份回复保留在本地。/)).toBeVisible();
  await page.getByRole('link', { name: '设置', exact: true }).click();
  await page.getByRole('tab', { name: '成员', exact: true }).click();
  await page.getByRole('textbox', { name: '成员邮箱' }).fill('new@example.com');
  await page.getByRole('button', { name: '添加成员', exact: true }).click();
  await expect(page.getByText('new@example.com', { exact: true })).toBeVisible();
  await page.getByRole('tab', { name: '安全', exact: true }).click();
  await page.getByRole('switch', { name: '双重验证演示' }).click();
  await expect(page.getByRole('switch', { name: '双重验证演示' })).toBeChecked();
});

test('Chat supports local history, model modes, IME, new and deleted conversations', async ({
  page,
}) => {
  await page.goto('/templates/chat');
  const input = page.getByRole('textbox', { name: '向助手提问' });
  await input.fill('主题 token 怎么用');
  await input.dispatchEvent('keydown', { key: 'Enter', code: 'Enter', isComposing: true });
  await expect(page.locator('.template-messages')).toHaveCount(0);
  await input.press('Enter');
  await expect(page.locator('.template-messages')).toContainText('RingThemeProvider');
  await page.reload();
  await page
    .getByRole('navigation', { name: '历史记录' })
    .getByRole('button', { name: '主题 token 怎么用', exact: true })
    .click();
  await expect(page.locator('.template-messages')).toContainText('RingThemeProvider');
  await page.getByRole('button', { name: '新对话', exact: true }).click();
  await expect(page.getByRole('heading', { name: '本地助手', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: '删除对话 主题 token 怎么用' }).click();
  await expect(
    page
      .getByRole('navigation', { name: '历史记录' })
      .getByText('主题 token 怎么用', { exact: true }),
  ).toHaveCount(0);
});

test('Landing billing, plan explanation and FAQ are functional', async ({ page }) => {
  await page.goto('/templates/landing');
  await expect(page.locator('.landing-price').nth(1)).toContainText('99');
  await page.getByRole('switch', { name: '按年计费' }).click();
  await expect(page.locator('.landing-price').nth(1)).toContainText('79');
  await page.getByRole('button', { name: '选择 Team', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Team 方案' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: '选择方案会收费吗？' }).click();
  await expect(
    page.getByText('不会。这里的价格和方案仅用于展示，选择后只打开本地说明。'),
  ).toBeVisible();
});

test('templates inherit the selected primary palette and system color mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => {
    localStorage.setItem('ring-theme', 'system');
    localStorage.setItem('ring-colors', JSON.stringify({ primary: 'rose', neutral: 'stone' }));
  });
  const colors: string[] = [];
  for (const path of [
    '/docs/components/button',
    '/templates/chat',
    '/templates/dashboard/home',
    '/templates/landing',
  ]) {
    await page.goto(path);
    if (path.startsWith('/docs'))
      await expect(page.getByRole('button', { name: '保存更改', exact: true }).first()).toBeVisible();
    else if (path.includes('/chat'))
      await expect(page.getByRole('textbox', { name: '向助手提问', exact: true })).toBeVisible();
    else if (path.includes('/dashboard'))
      await expect(page.getByRole('heading', { name: '概览', level: 1 })).toBeVisible();
    else await expect(page.getByRole('heading', { level: 1 })).toContainText('服务方案');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    colors.push(
      await page
        .locator('html')
        .evaluate((node) => getComputedStyle(node).getPropertyValue('--rui-primary').trim()),
    );
  }
  expect(new Set(colors).size).toBe(1);
  expect(colors[0]).not.toBe('');
  const primary = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.backgroundColor = 'var(--rui-primary)';
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color.match(/[\d.]+/g)!.map(Number);
  });
  expect(primary[0]).toBeGreaterThan(primary[1]);
  expect(primary[0]).toBeGreaterThan(primary[2]);
});

for (const theme of ['dark', 'light'])
  for (const width of [390, 1440]) {
    test(`public routes fit the viewport: ${theme}/${width}`, async ({ page }) => {
      await page.addInitScript((mode) => localStorage.setItem('ring-theme', mode), theme);
      await page.setViewportSize({ width, height: 1000 });
      for (const [name, path] of [
        ['templates', '/templates'],
        ['docs', '/docs/components/input'],
        ['chat', '/templates/chat'],
        ['landing', '/templates/landing'],
        ['dashboard', '/templates/dashboard/home'],
      ]) {
        await page.goto(path);
        if (name === 'docs') {
          await expect(page.locator('#docs-title')).toHaveText('Input');
          await expect(
            page.locator('.site-preview-stage').locator(':scope > *').first(),
          ).toBeVisible();
        } else if (name === 'chat') {
          await expect(
            page.getByRole('textbox', { name: '向助手提问', exact: true }),
          ).toBeVisible();
        } else if (name === 'dashboard') {
          await expect(page.getByRole('heading', { name: '概览', level: 1 })).toBeVisible();
        } else if (name === 'landing') {
          await expect(page.getByRole('heading', { level: 1 })).toContainText('服务方案');
        } else {
          await expect(page.getByRole('heading', { level: 1 })).toHaveText('概览');
        }
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect
          .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
          .toBe(true);
        await page.screenshot({
          path: `.logs/unified-${name}-${theme}-${width}.png`,
          fullPage: true,
        });
      }
    });
  }
