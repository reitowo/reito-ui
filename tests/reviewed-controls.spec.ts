import { expect, test, type Page } from '@playwright/test';
import { contrastRatio } from '../scripts/token-contrast.mjs';

async function openComponentExample(page: Page, id: string) {
  const examples: Record<string, [string, string]> = {
    segmented: ['toggle-group', '[data-example-preview="Default"]'],
    'async-combobox': ['combobox', '[data-example-preview="RemoteOverview"]'],
  };
  const mapping = examples[id];
  await page.goto('/docs/components/' + (mapping?.[0] ?? id));
  const stage = mapping
    ? page.getByRole('region', { name: '用法示例' }).locator(mapping[1])
    : page.locator('[data-testid="site-component-preview"]');
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toBeVisible();
  return stage;
}

test('mixed checkbox has its own visible mark and follows child selection', async ({ page }) => {
  const stage = await openComponentExample(page, 'checkbox');
  const all = stage.getByRole('checkbox', { name: '全部文件' });
  await expect(all).toHaveAttribute('aria-checked', 'mixed');
  await expect(all.locator('.lucide-minus')).toBeVisible();
  await expect(all.locator('.lucide-check')).toBeHidden();
  await all.click();
  await expect(stage.getByRole('checkbox', { name: '评审记录' })).toBeChecked();
  await expect(all.locator('.lucide-check')).toBeVisible();
  await all.click();
  await expect(all).not.toBeChecked();
});

test('textarea can turn resizing on without losing the draft', async ({ page }) => {
  const stage = await openComponentExample(page, 'textarea');
  const editor = stage.getByRole('textbox', { name: '任务说明' });
  await editor.fill('评审中的草稿');
  await expect(editor).toHaveCSS('resize', 'none');
  await stage.getByRole('switch').click();
  await expect(editor).toHaveCSS('resize', 'vertical');
  await stage.getByRole('switch').click();
  await expect(editor).toHaveCSS('resize', 'none');
  await expect(editor).toHaveValue('评审中的草稿');
});

test('the tactile switch uses a centered circular thumb with even margins and one contact shadow', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    localStorage.setItem('ring-theme', 'dark');
    localStorage.setItem('ring-density', 'comfortable');
    localStorage.setItem('ring-theme-adjustments', JSON.stringify({ surfaceStyle: 'tactile' }));
  });
  const stage = await openComponentExample(page, 'textarea');
  await expect(page.locator('html')).toHaveAttribute('data-surface-style', 'tactile');
  const control = stage.getByRole('switch', { name: '允许调整高度' });
  await expect(control).not.toBeChecked();
  await control.press('Space');
  await expect(control).toBeChecked();
  const thumb = control.locator('[data-slot="switch-thumb"]');
  const trackBounds = (await control.boundingBox())!;
  const checkedBounds = (await thumb.boundingBox())!;
  for (const state of ['on', 'off']) {
    if (state === 'off') {
      await control.press('Space');
      await expect(control).not.toBeChecked();
    }
    const body = (await thumb.boundingBox())!;
    const knob = await thumb.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        boxShadow: style.boxShadow,
        backgroundImage: style.backgroundImage,
        scale: style.scale,
      };
    });
    const visibleShadows = knob.boxShadow.split(/,(?![^()]*\))/)
      .map((shadow) => shadow.trim())
      .filter((shadow) => !shadow.startsWith('rgba(0, 0, 0, 0)'));
    expect(visibleShadows).toHaveLength(1);
    expect(visibleShadows[0]).toMatch(/0px 1px 1px 0px$/);
    expect(knob.backgroundImage).toBe('none');
    expect(knob.scale).toBe('none');
    expect(await control.evaluate((node) => getComputedStyle(node).boxShadow)).toContain('inset');
    expect(body.width).toBeCloseTo(body.height, 1);
    const verticalGap = body.y - trackBounds.y;
    const endGap = state === 'on'
      ? trackBounds.x + trackBounds.width - body.x - body.width
      : body.x - trackBounds.x;
    expect(verticalGap).toBeGreaterThan(1);
    expect(endGap).toBeGreaterThan(1);
    expect(Math.abs(verticalGap - endGap)).toBeLessThan(0.6);
    if (state === 'off') expect(body.x).toBeLessThan(checkedBounds.x);
  }
});

test('the dark off track stays visible against the review surface in both switch sizes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    localStorage.setItem('ring-theme', 'dark');
    localStorage.setItem('ring-theme-adjustments', JSON.stringify({ surfaceStyle: 'tactile' }));
  });
  const stage = await openComponentExample(page, 'switch');
  for (const name of ['自动保存', '紧凑开关']) {
    const control = stage.getByRole('switch', { name });
    await control.click();
    await expect(control).not.toBeChecked();
    const [surface, border, groove, thumbBg] = await control.evaluate((node) => {
      const parse = (cssColor: string) => {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = cssColor;
        ctx.fillRect(0, 0, 1, 1);
        return Array.from(ctx.getImageData(0, 0, 1, 1).data, (n) => n / 255);
      };
      let bgNode: HTMLElement | null = node.parentElement;
      let surface = [0, 0, 0, 0];
      while (bgNode) {
        const candidate = parse(getComputedStyle(bgNode).backgroundColor);
        if (candidate[3] > 0.9) {
          surface = candidate;
          break;
        }
        bgNode = bgNode.parentElement;
      }
      const trackStyle = getComputedStyle(node);
      const thumbNode = node.querySelector('[data-slot="switch-thumb"]')!;
      return [
        surface,
        parse(trackStyle.borderBottomColor),
        parse(trackStyle.backgroundColor),
        parse(getComputedStyle(thumbNode).backgroundColor),
      ];
    });
    expect(contrastRatio(border, surface)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(groove, surface)).toBeGreaterThanOrEqual(1.3);
    expect(contrastRatio(border, groove)).toBeGreaterThanOrEqual(1.6);
    expect(contrastRatio(thumbBg, groove)).toBeGreaterThanOrEqual(3);
  }
});

test('segmented selection moves the indicator and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const stage = await openComponentExample(page, 'segmented');
  const group = stage.locator('[data-slot="toggle-group"]');
  const second = stage.getByRole('button', { name: '斜体', exact: true });
  await expect(group).toHaveAttribute('data-indicator', 'true');
  const start = await group.evaluate(el => getComputedStyle(el, '::before').transform);
  await second.click();
  await expect(second).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => group.evaluate(el => getComputedStyle(el, '::before').transform)).not.toEqual(start);
  expect(await group.evaluate(el => getComputedStyle(el, '::before').transitionDuration)).toBe('0s');
});

test('scrolling Listbox leaves space between options and the overlay rail', async ({ page }) => {
  await page.goto('/docs/components/listbox#example-playground');
  const stage = page
    .getByRole('region', { name: '用法示例' })
    .locator('[data-example-preview="Playground"]');
  const viewport = stage.locator('[data-slot="listbox-viewport"]');
  const list = stage.getByRole('listbox');
  await expect(viewport).toHaveAttribute('data-has-overflow-y', '');
  await expect(viewport).toHaveCSS('scrollbar-width', 'none');
  const rail = stage.locator('[data-slot="scroll-area-scrollbar"][data-orientation="vertical"]');
  const options = list.getByRole('option');
  const [railBox, first, second] = await Promise.all([
    rail.boundingBox(),
    options.nth(0).boundingBox(),
    options.nth(1).boundingBox(),
  ]);
  expect(railBox!.x - first!.x - first!.width).toBeGreaterThan(3);
  expect(second!.y - first!.y - first!.height).toBeGreaterThan(1);
  await list.press('End');
  await expect.poll(() => viewport.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
});

test('a multiline draft scrolls under a draggable thumb without reserving a gutter', async ({ page }) => {
  const stage = await openComponentExample(page, 'textarea');
  const editor = stage.getByRole('textbox', { name: '任务说明' });
  const thumb = stage.locator('[data-slot="textarea-scrollbar"][data-overflow] > span').first();
  const shortWidth = await editor.evaluate(el => el.clientWidth);
  await editor.fill(Array.from({ length: 45 }, (_, index) => '第 ' + index + ' 行').join('\n'));
  await editor.evaluate(el => { el.scrollTop = 0; });
  await expect(thumb).toBeVisible();
  expect(await editor.evaluate(el => el.clientWidth)).toBe(shortWidth);
  const first = (await thumb.boundingBox())!;
  const box = (await editor.boundingBox())!;
  expect(first.x).toBeGreaterThan(box.x + box.width / 2);
  expect(first.x + first.width).toBeLessThanOrEqual(box.x + box.width);
  await page.mouse.move(first.x + first.width / 2, first.y + first.height / 2);
  await page.mouse.down();
  await page.mouse.move(first.x + first.width / 2, box.y + box.height - 8,{steps: 8});
  await page.mouse.up();
  await expect.poll(() => editor.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  await editor.fill('短备注');
  await expect(thumb).toHaveCount(0);
});

test('select filters groups by label, handles empty results and accepts the keyboard selection', async ({ page }) => {
  const stage = await openComponentExample(page, 'select');
  const trigger = stage.getByRole('combobox', { name: '选择执行位置' });
  await trigger.click();
  const filter = page.getByRole('textbox', { name: '筛选选项' });
  await expect(filter).toBeFocused();
  await filter.fill('不存在');
  await expect(page.getByText('没有匹配的选项', { exact: true })).toBeVisible();
  await filter.fill('隔离');
  await expect(page.getByRole('option', { name: '隔离工作区' })).toBeVisible();
  await filter.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(trigger).toContainText('隔离工作区');
  await trigger.click();
  await expect(filter).toHaveValue('');
  await page.getByRole('option', { name: '清除选择' }).click();
  await expect(trigger).toContainText('选择位置');
});

test('local and loaded single selections use the same value semantics', async ({ page }) => {
  for (const id of ['combobox', 'async-combobox']) {
    const stage = await openComponentExample(page, id);
    const input = stage.getByRole('combobox').first();
    await input.fill('Type');
    await page.getByRole('option', { name: /TypeScript/ }).click();
    await expect(input).toHaveValue('TypeScript');
  }
});

test('OTP accepts only digits and preserves keyboard navigation', async ({ page }) => {
  const stage = await openComponentExample(page, 'input-otp');
  const input = stage.getByLabel('六位验证码');
  await input.pressSequentially('12x3456');
  await expect(input).toHaveValue('123456');
  await expect(stage.locator('[data-slot="input-otp-slot"]')).toHaveCount(6);
  await input.press('Backspace');
  await expect(input).toHaveValue('12345');
});
