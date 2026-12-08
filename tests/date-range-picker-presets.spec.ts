import { storybookUrl } from './select-option';
import { expect, test, type Page } from '@playwright/test';
import { scanAccessibility } from './helpers/accessibility';

const prefix = 'datepicker';

async function open(
  page: Page,
  story: string,
  trigger: RegExp = /^日期范围：/,
  globals = 'theme:dark;density:compact',
) {
  await page.goto(
    `${storybookUrl}/iframe.html?id=${prefix}--range-${story}&viewMode=story&globals=${globals}`,
  );
  const button = page.getByRole('button', { name: trigger });
  await expect(button).toBeVisible({ timeout: 15_000 });
  await button.click();
  await expect(page.locator('[data-slot="popover-content"]')).toBeVisible();
  return button;
}

test('default common presets are discoverable', async ({ page }) => {
  await open(page, 'preset-draft');
  const presets = page.locator('[data-slot="date-range-presets"]');
  await expect(presets).toBeVisible();
  await expect(page.locator('[data-slot="calendar"] [aria-current="date"]')).toHaveText('15');
  for (const label of ['今天', '近 7 天', '近 30 天', '本月'])
    await expect(presets.getByRole('button', { name: label, exact: true })).toBeVisible();
});

test('the published interactive Story completes validation, commit and Cancel assertions', async ({
  page,
}) => {
  await page.goto(`${storybookUrl}/iframe.html?id=${prefix}--range-interactive&viewMode=story`);
  await expect(page.locator('output[role="status"]')).toHaveText('已应用 9 月 10 日至 9 月 20 日', {
    timeout: 30000,
  });
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('preset changes draft and commits only after Apply', async ({ page }) => {
  await open(page, 'preset-draft');
  const output = page.getByTestId('preset-value');
  await expect(output).toHaveText('2026-09-01 / 2026-09-07');
  await page.getByRole('button', { name: '近 7 天', exact: true }).click();
  await expect(page.getByLabel('开始日期')).toHaveValue('2026-09-09');
  await expect(page.getByLabel('结束日期')).toHaveValue('2026-09-15');
  await expect(output).toHaveText('2026-09-01 / 2026-09-07');
  await page.getByRole('button', { name: '应用范围' }).click();
  await expect(output).toHaveText('2026-09-09 / 2026-09-15');
});

test('Cancel discards the selected preset draft', async ({ page }) => {
  const trigger = await open(page, 'preset-draft');
  await page.getByRole('button', { name: '本月', exact: true }).click();
  await page.getByRole('button', { name: '取消', exact: true }).click();
  await trigger.click();
  await expect(page.getByLabel('开始日期')).toHaveValue('2026-09-01');
  await expect(page.getByLabel('结束日期')).toHaveValue('2026-09-07');
});

test('Escape discards input edits and returns focus to the trigger', async ({ page }) => {
  const trigger = await open(page, 'preset-draft');
  await page.getByLabel('开始日期').fill('2026-09-12');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(page.getByLabel('开始日期')).toHaveValue('2026-09-01');
});

test('bounds disable presets that would create an invalid range', async ({ page }) => {
  await open(page, 'preset-bounds');
  await expect(page.getByRole('button', { name: '今天', exact: true })).toBeEnabled();
  for (const label of ['近 7 天', '近 30 天', '本月']) {
    const preset = page.getByRole('button', { name: label, exact: true });
    await expect(preset).toBeDisabled();
    await expect(preset).toHaveAttribute('title', /(早于|晚于)允许范围/);
  }
});

test('locale and format callback update trigger and calendar language', async ({ page }) => {
  await open(page, 'english-locale', /^Reporting period：/);
  await expect(page.getByRole('grid', { name: 'September 2026' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: /^Reporting period：Sep 1, 2026 — Sep 7, 2026$/ }),
  ).toBeVisible();
  await expect(page.locator('[data-slot="popover-content"] [lang="en-US"]')).toHaveCount(1);
});

test('presets can be removed or replaced by the host', async ({ page }) => {
  await open(page, 'without-presets');
  await expect(page.locator('[data-slot="date-range-presets"]')).toHaveCount(0);
  await page.goto(`${storybookUrl}/iframe.html?id=${prefix}--range-custom-presets&viewMode=story`);
  await page.getByRole('button', { name: /^日期范围：/ }).click();
  await expect(page.getByRole('button', { name: '发布窗口', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '发布窗口', exact: true }).click();
  await expect(page.getByLabel('开始日期')).toHaveValue('2026-09-13');
  await expect(page.getByLabel('结束日期')).toHaveValue('2026-09-17');
});

test('Clear commits an empty controlled value', async ({ page }) => {
  await open(page, 'preset-draft');
  await page.getByRole('button', { name: '清除', exact: true }).click();
  await expect(page.getByTestId('preset-value')).toHaveText(' / ');
  await expect(page.getByRole('button', { name: /^日期范围：选择日期范围$/ })).toBeVisible();
});

test('Playground changes locale, format and presets without leaving the Story', async ({
  page,
}) => {
  await page.goto(`${storybookUrl}/?path=/story/${prefix}--range-playground`);
  const frame = page.frameLocator('#storybook-preview-iframe');
  await expect(frame.getByRole('button', { name: /^日期范围：/ })).toBeVisible({ timeout: 15_000 });
  await page.getByRole('tab', { name: /^Controls/ }).click();
  const path = new URL(page.url()).searchParams.get('path');
  await page.locator('input[type="radio"][value="en-US"]').check();
  await page.locator('input[type="radio"][value="short"]').check();
  await expect(frame.getByRole('button', { name: /日期范围：.*Sep.*2026/ })).toBeVisible();
  await page
    .locator('[id="control-showPresets"]')
    .evaluate((element: HTMLInputElement) => element.click());
  await frame.getByRole('button', { name: /^日期范围：/ }).click();
  await expect(frame.locator('[data-slot="date-range-presets"]')).toHaveCount(0);
  expect(new URL(page.url()).searchParams.get('path')).toBe(path);
});

for (const theme of ['dark', 'light'])
  for (const density of ['compact', 'comfortable'])
    test(`${theme}/${density}: preset popup passes accessibility checks and fits a narrow work surface`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 420, height: 760 });
      await open(page, 'preset-draft', /^日期范围：/, `theme:${theme};density:${density}`);
      const popup = page.locator('[data-slot="popover-content"]');
      // Audit the painted resting state, after the intentionally translucent entry.
      await expect(popup).toHaveCSS('opacity', '1');
      await expect
        .poll(() =>
          popup.evaluate((node) =>
            node
              .getAnimations({ subtree: true })
              .some((animation) => animation.playState === 'running' || animation.pending),
          ),
        )
        .toBe(false);
      expect(await scanAccessibility(page, { rules: { region: { enabled: false } } })).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.screenshot({
        path: `.logs/date-range-picker/${theme}-${density}.png`,
        fullPage: true,
      });
    });

for (const theme of ['dark', 'light'])
  for (const density of ['compact', 'comfortable'])
    test(`${theme}/${density}: selected dates preserve their color pair while hovered`, async ({
      page,
    }) => {
      await open(page, 'preset-draft', /^日期范围：/, `theme:${theme};density:${density}`);
      async function preserve(selector: string) {
        const selected = page.locator(selector).first();
        const before = await selected.evaluate((element) => {
          const s = getComputedStyle(element);
          return { background: s.backgroundColor, color: s.color };
        });
        await selected.hover();
        await expect
          .poll(() =>
            selected.evaluate((element) => {
              const s = getComputedStyle(element);
              return { background: s.backgroundColor, color: s.color };
            }),
          )
          .toEqual(before);
        expect(before.background).not.toBe(before.color);
      }
      await preserve('[data-slot="popover-content"] button[data-range-start="true"]');
      await preserve('[data-slot="popover-content"] button[data-range-end="true"]');
      await page.goto(
        `${storybookUrl}/iframe.html?id=datepicker--calendar-default&viewMode=story&globals=theme:${theme};density:${density}`,
      );
      await expect(page.locator('button[data-selected-single="true"]')).toHaveCount(1);
      await preserve('button[data-selected-single="true"]');
    });
