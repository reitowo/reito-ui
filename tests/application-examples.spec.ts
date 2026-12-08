import catalog from '../apps/lab/src/catalog-manifest.json' with { type: 'json' };
import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
async function select(page: Page, name: string, option: string) {
  await page.getByRole('combobox', { name, exact: true }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
}
async function exported(page: Page, name: string) {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name, exact: true }).click();
  return readFile((await (await download).path())!, 'utf8');
}
test('all six original examples open under one persistent workbench navigation', async ({
  page,
}) => {
  await page.goto('/templates');
  const nav = page.getByRole('navigation', { name: '应用导航' });
  for (const [label, path, heading] of [
    ['店铺运营', 'operations', '店铺运营'],
    ['产品分析', 'analytics', '产品分析'],
    ['任务看板', 'projects', '项目任务'],
    ['收件箱', 'dashboard/inbox', '收件箱'],
    ['本地助手', 'chat', '本地助手'],
    ['服务方案', 'landing', '服务方案'],
  ]) {
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/templates/${path}$`));
    await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
    await expect(nav).toHaveCount(1);
  }
  await nav.getByRole('link', { name: '工作台总览', exact: true }).click();
  await expect(page).toHaveURL(/\/templates$/);
});
test('operations filters, exports resolved rows, and handles an empty result', async ({ page }) => {
  await page.goto('/templates/operations');
  await select(page, '销售渠道', '企业采购');
  await select(page, '订单状态', '待发货');
  await expect(page.getByText('¥5,297', { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('table')).toContainText('SO-2402');
  await expect(page.getByRole('table')).not.toContainText('SO-2401');
  const csv = await exported(page, '导出当前订单');
  expect(csv.split('\r\n')).toHaveLength(4);
  expect(csv).toContain('SO-2402');
  expect(csv).not.toContain('SO-2401');
  await page.getByPlaceholder('搜索订单、客户或商品…').fill('青岚编辑部');
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(2);
  expect(await exported(page, '导出当前订单')).toContain('SO-2410');
  await page.getByPlaceholder('搜索订单、客户或商品…').fill('不存在的订单');
  await expect(page.getByText('没有符合条件的订单')).toBeVisible();
});
test('operations saves notes and shipment status across reload', async ({ page }) => {
  await page.goto('/templates/operations');
  await page.getByRole('button', { name: 'SO-2401', exact: true }).click();
  await page.getByLabel('履约备注').fill('周五下午发出');
  await page.getByRole('button', { name: '保存备注', exact: true }).click();
  await page.reload();
  await page.getByRole('button', { name: 'SO-2401', exact: true }).click();
  await expect(page.getByLabel('履约备注')).toHaveValue('周五下午发出');
  await page.getByRole('button', { name: '标记为已发货' }).click();
  await expect(page.getByRole('dialog')).toContainText('运输中');
  await expect(page.getByRole('button', { name: '标记为已发货' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.getByRole('row').filter({ hasText: 'SO-2401' })).toContainText('运输中');
  await page.getByRole('checkbox', { name: '选择记录 SO-2402', exact: true }).check();
  await expect(page.getByRole('button', { name: '批量发货 (1)', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: '批量发货 (1)', exact: true }).click();
  await expect(page.getByRole('row').filter({ hasText: 'SO-2402' })).toContainText('运输中');
  await expect(page.getByRole('button', { name: '批量发货', exact: true })).toBeDisabled();
});
test('analytics range, comparison, metric and channel controls stay coherent', async ({ page }) => {
  await page.goto('/templates/analytics');
  await select(page, '分析时间范围', '最近 7 天');
  await expect(page.getByText('11-19 — 11-25', { exact: true })).toBeVisible();
  await page.getByRole('checkbox', { name: '对比上一周期' }).uncheck();
  await expect(page.getByText('上一周期', { exact: true })).toHaveCount(0);
  await page.getByRole('tab', { name: '订阅收入', exact: true }).click();
  await expect(page.getByRole('tabpanel')).toContainText('¥');
  const totals = await exported(page, '导出渠道汇总');
  expect(totals.split('\r\n')).toHaveLength(5);
  await page.getByRole('table').getByRole('button', { name: '自然搜索', exact: true }).click();
  await page.getByRole('button', { name: '只分析此渠道' }).click();
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(2);
  const csv = await exported(page, '导出渠道汇总');
  expect(csv.split('\r\n')).toHaveLength(2);
  expect(csv).toContain('自然搜索');
  expect(csv).not.toContain('产品推荐');
  const fields = csv.split('\r\n')[1].replaceAll('"', '').split(',');
  expect(Number(fields[3])).toBeCloseTo((Number(fields[2]) / Number(fields[1])) * 100, 2);
});
test('project creation, details and keyboard movement persist', async ({ page }) => {
  await page.goto('/templates/projects');
  await page.getByRole('button', { name: '新建任务', exact: true }).click();
  await expect(page.getByRole('button', { name: '创建任务', exact: true })).toBeDisabled();
  await page.getByLabel('任务名称', { exact: true }).fill('统一导出命名');
  await page.getByLabel('描述', { exact: true }).fill('保留日期和筛选范围');
  await page.getByRole('button', { name: '创建任务', exact: true }).click();
  await page
    .getByRole('button', { name: '移动 统一导出命名', exact: true })
    .press('Alt+ArrowRight');
  await expect(page.getByRole('region', { name: '进行中', exact: true })).toContainText(
    '统一导出命名',
  );
  await page.reload();
  await expect(page.getByRole('region', { name: '进行中', exact: true })).toContainText(
    '统一导出命名',
  );
  await page.getByRole('button', { name: '查看 ORB-108', exact: true }).click();
  await select(page, '状态', '已完成');
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: '任务列表', exact: true }).click();
  await page.getByRole('textbox', { name: '搜索任务列表' }).fill('统一导出命名');
  await expect(page.getByRole('region', { name: '任务列表', exact: true })).toContainText('已完成');
  await page.reload();
  await page.getByRole('textbox', { name: '搜索任务列表' }).fill('统一导出命名');
  await expect(page.getByRole('region', { name: '任务列表', exact: true })).toContainText('已完成');
});
for (const theme of ['dark', 'light'])
  for (const density of ['compact', 'comfortable'])
    test(`${theme}/${density} applications contain narrow content and navigation`, async ({
      page,
    }) => {
      await page.addInitScript(
        ({ theme, density }) => {
          localStorage.setItem('ring-theme', theme);
          localStorage.setItem('ring-density', density);
        },
        { theme, density },
      );
      await page.setViewportSize({ width: 390, height: 844 });
      for (const app of ['operations', 'analytics', 'projects']) {
        await page.goto(`/templates/${app}`);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        ).toBe(true);
        await page.getByRole('button', { name: '打开导航', exact: true }).click();
        await expect(page.getByRole('link', { name: '工作台总览' })).toBeVisible();
        await page.keyboard.press('Escape');
      }
    });
test('renderCard slot exposes a separate keyboard accessible action', async ({ page }) => {
  await page.goto(
    'http://127.0.0.1:6007/iframe.html?id=复杂-kanban-看板--card-content&viewMode=story',
  );
  const action = page.getByRole('button', { name: '查看任务', exact: true });
  await expect(action).toBeVisible();
  await action.focus();
  await expect(action).toBeFocused();
  expect(await action.evaluate((node) => node.parentElement?.closest('button') === null)).toBe(
    true,
  );
});

test('a hidden selection is not shipped by the visible filtered action', async ({ page }) => {
  await page.goto('/templates/operations');
  await page.getByRole('checkbox', { name: '选择记录 SO-2401', exact: true }).check();
  await select(page, '销售渠道', '企业采购');
  await expect(page.getByRole('button', { name: '批量发货', exact: true })).toBeDisabled();
  await page.getByRole('checkbox', { name: '选择记录 SO-2402', exact: true }).check();
  await page.getByRole('button', { name: '批量发货 (1)', exact: true }).click();
  await select(page, '销售渠道', '全部渠道');
  await expect(page.getByRole('row').filter({ hasText: 'SO-2401' })).toContainText('待发货');
  await expect(page.getByRole('row').filter({ hasText: 'SO-2402' })).toContainText('运输中');
});

test('moving a priority-filtered task preserves other tasks', async ({ page }) => {
  await page.goto('/templates/projects');
  await select(page, '任务优先级筛选', '高优先级');
  await page
    .getByRole('button', { name: '移动 搜索结果支持键盘快速定位', exact: true })
    .press('Alt+ArrowRight');
  await select(page, '任务优先级筛选', '全部优先级');
  await expect(
    page.getByRole('region', { name: '任务看板', exact: true }).getByRole('listitem'),
  ).toHaveCount(7);
  await expect(page.getByRole('region', { name: '进行中', exact: true })).toContainText(
    '搜索结果支持键盘快速定位',
  );
  await expect(page.getByRole('region', { name: '待开始', exact: true })).toContainText(
    '邀请链接过期后的提示',
  );
});

test('capture the three composed working surfaces in both themes', async ({ page }) => {
  for (const theme of ['dark', 'light']) {
    await page.addInitScript((theme) => {
      localStorage.setItem('ring-theme', theme);
      localStorage.setItem('ring-density', 'compact');
    }, theme);
    for (const app of ['operations', 'analytics', 'projects']) {
      await page.setViewportSize({ width: 1451, height: 1000 });
      await page.goto(`/templates/${app}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      if (app !== 'projects')
        await expect(page.locator('[data-slot="chart"] svg').first()).toBeVisible();
      await page.screenshot({
        path: `.logs/examples-20261125-${app}-${theme}.png`,
        animations: 'disabled',
      });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({
        path: `.logs/examples-20261125-${app}-${theme}-mobile.png`,
        animations: 'disabled',
      });
    }
  }
});

test('theme edits preview across views, export both palettes, and save only when applied', async ({
  page,
}) => {
  await page.goto('/templates/operations?theme=1');
  const editor = page.getByRole('complementary', { name: '主题编辑' });
  await editor.getByRole('button', { name: '深色', exact: true }).click();
  await editor.getByRole('tab', { name: '样式', exact: true }).click();
  await page.screenshot({ path: '.logs/unified-theme-workspace-dark.png', animations: 'disabled' });
  await editor.getByRole('tab', { name: '配色', exact: true }).click();
  await select(page, '主色', '蓝色');
  const darkPrimary = await page
    .locator('html')
    .evaluate((node) => node.style.getPropertyValue('--rui-primary'));
  await editor.getByRole('button', { name: '浅色', exact: true }).click();
  await select(page, '主色', '玫红');
  const lightPrimary = await page
    .locator('html')
    .evaluate((node) => node.style.getPropertyValue('--rui-primary'));
  expect(darkPrimary).not.toEqual(lightPrimary);
  await editor.getByRole('tab', { name: '字体', exact: true }).click();
  await select(page, '界面字体', '系统字体');
  await expect(page.locator('html')).toHaveAttribute('style', /--rui-font-sans: system-ui/);
  const lineHeight = editor.getByLabel('阅读行高数值', { exact: true });
  await lineHeight.fill('2');
  await lineHeight.press('Tab');
  const weight = editor.getByLabel('强调字重数值', { exact: true });
  await weight.fill('700');
  await weight.press('Tab');
  await expect(page.locator('html')).toHaveAttribute('style', /--rui-line-reading: 2;/);
  await expect(page.locator('html')).toHaveAttribute('style', /--rui-font-weight-medium: 700;/);
  await editor.getByRole('tab', { name: '样式', exact: true }).click();
  await select(page, '缓动曲线', '回弹');
  await expect(page.locator('html')).toHaveAttribute(
    'style',
    /--rui-motion-easing: var\(--rui-motion-easing-spring\)/,
  );
  const radius = editor.getByLabel('圆角数值', { exact: true });
  await radius.fill('0');
  await radius.press('Tab');
  await page.screenshot({
    path: '.logs/unified-theme-workspace-light.png',
    animations: 'disabled',
  });
  await expect(page.locator('html')).toHaveAttribute('style', /--rui-radius: 0rem/);
  await page.getByRole('link', { name: '产品分析', exact: true }).click();
  await expect(page.getByRole('heading', { name: '产品分析', level: 1 })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('html')).toHaveAttribute('style', /--rui-radius: 0rem/);
  await editor.getByRole('tab', { name: '导出', exact: true }).click();
  const css = await exported(page, '下载');
  expect(css).toContain('[data-theme="light"]');
  expect(css).toContain('[data-theme="dark"]');
  expect(css).toContain('--rui-radius: 0rem;');
  await select(page, '导出格式', 'JSON');
  const preset = JSON.parse(await exported(page, '下载'));
  expect(preset.light.colors.primary).toBe('rose');
  expect(preset.dark.colors.primary).toBe('blue');
  expect(preset.dark.tokens.semantic.radius).toBe('0rem');
  expect(preset.dark.tokens.semantic['line-reading']).toBe('2');
  expect(preset.light.tokens.semantic['motion-easing']).toBe('var(--rui-motion-easing-spring)');
  await editor.getByRole('button', { name: '应用到工作台' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('style', /--rui-radius: 0rem/);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(editor).toHaveCount(0);
});

test('narrow theme editor stays usable and closing an unapplied draft restores the preview', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/templates?theme=1');
  const editor = page.getByRole('complementary', { name: '主题编辑' });
  await editor.getByRole('tab', { name: '样式', exact: true }).click();
  const radius = editor.getByLabel('圆角数值', { exact: true });
  await radius.fill('0');
  await radius.press('Tab');
  await expect(page.locator('html')).toHaveAttribute('style', /--rui-radius: 0rem/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await page.screenshot({ path: '.logs/unified-theme-mobile.png', animations: 'disabled' });
  await page.getByRole('button', { name: '主题编辑', exact: true }).click();
  await expect(page.locator('html')).not.toHaveAttribute('style', /--rui-radius: 0rem/);
});

test('component previews are searchable by layer and retain the live business theme', async ({
  page,
}) => {
  await page.goto('/templates/operations?theme=1');
  await page.getByRole('button', { name: '选择预览组件', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: '选择预览组件' });
  await expect(dialog.getByRole('option')).toHaveCount(catalog.entries.length);
  for (const [id, label] of [
    ['button', 'Button'],
    ['kanban', 'Kanban'],
    ['code-block', 'CodeBlock'],
  ]) {
    await dialog.getByPlaceholder('搜索组件名称…').fill(id);
    await dialog
      .getByRole('option', { name: label, exact: label === 'Button' })
      .first()
      .click();
    const preview = page.locator(`[data-component-preview="${id}"]`);
    await expect(preview).toBeVisible();
    await expect(preview.locator('.site-preview-content > *').first()).toBeVisible();
    await expect(preview.getByText('预览未能显示，请重置后重试。')).toHaveCount(0);
    if (id !== 'code-block')
      await page.getByRole('button', { name: '更换组件', exact: true }).click();
  }
  await page.getByRole('button', { name: '返回业务页', exact: true }).click();
  await expect(page.getByRole('heading', { name: '店铺运营', exact: true })).toBeVisible();
});

test('the workbench schedule saves event changes and supports a second calendar view', async ({
  page,
}) => {
  await page.goto('/templates/schedule');
  await page.getByRole('button', { name: '月', exact: true }).click();
  await expect(page.getByRole('button', { name: '月', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByText('工作区改版评审', { exact: true }).click();
  await page.getByLabel('标题', { exact: true }).fill('改版验收');
  await page.getByRole('button', { name: '保存事件', exact: true }).click();
  await expect(page.getByText('改版验收', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('改版验收', { exact: true })).toBeVisible();
});
