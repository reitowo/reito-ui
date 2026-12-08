import { storybookUrl } from './select-option';
import { test, expect } from '@playwright/test';

for (const theme of ['dark','light']) for (const density of ['compact','comfortable']) {
  test('clear, select and short feedback keep component height: ' + theme + '/' + density, async ({ page }) => {
    await page.addInitScript(({ theme,density }) => {
      localStorage.setItem('ring-theme',theme);localStorage.setItem('ring-density',density);
      // This checks feedback geometry; the host clipboard is outside that contract.
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => undefined } });
    }, { theme,density });
    await page.goto('/docs/components/rating');
    const preview = page.getByTestId('site-component-preview');
    const rating = preview.locator('[data-slot="rating"]');
    const clear = rating.getByRole('button', { name:'清除本次回答质量' });
    const height = await rating.evaluate(node => node.getBoundingClientRect().height);
    const controls = rating.locator('[data-slot="rating-controls"]');
    const rowHeight = await controls.evaluate(node => node.getBoundingClientRect().height);
    await clear.click();
    await expect(clear).toBeDisabled();
    await expect(rating.getByRole('radio').first()).toBeFocused();
    expect(await rating.evaluate(node => node.getBoundingClientRect().height)).toBe(height);
    expect(await controls.evaluate(node => node.getBoundingClientRect().height)).toBe(rowHeight);
    await rating.getByRole('radio',{name:'2 星，共 5 星'}).check({force:true});
    await expect(clear).toBeEnabled();
    expect(await rating.evaluate(node => node.getBoundingClientRect().height)).toBe(height);
    await rating.getByRole('radio',{name:'5 星，共 5 星'}).locator('..').hover();
    expect(await rating.evaluate(node => node.getBoundingClientRect().height)).toBe(height);
    await clear.hover();
    await expect(rating.locator('[data-slot="rating-item"][data-filled="true"]')).toHaveCount(2);
    await clear.click();
    await expect(rating.locator('[data-slot="rating-item"][data-filled="true"]')).toHaveCount(0);
    await rating.getByRole('radio',{name:'2 星，共 5 星'}).check({force:true});
    await page.mouse.move(0,0);
    await rating.screenshot({path:'.logs/rating-stable-' + theme + '-' + density + '.png'});
    await page.goto('/docs/components/listbox');
    const list = preview.locator('[data-slot="listbox-field"]');
    const listHeight = await list.evaluate(node => node.getBoundingClientRect().height);
    const clearList = list.getByRole('button',{name:'清除',exact:true});
    await clearList.click();
    await expect(clearList).toBeDisabled();
    expect(await list.evaluate(node => node.getBoundingClientRect().height)).toBe(listHeight);
    await expect(list.getByRole('listbox')).toBeFocused();
    await page.goto('/docs/components/one-time-code');
    const code = preview.locator('[data-slot="one-time-code"]');
    const codeHeight = await code.evaluate(node => node.getBoundingClientRect().height);
    await code.getByRole('button',{name:'复制JumpServer 验证码'}).click();
    await expect(code.getByText('已复制',{exact:true})).toBeVisible();
    expect(await code.evaluate(node => node.getBoundingClientRect().height)).toBe(codeHeight);
    await page.goto(`${storybookUrl}/iframe.html?id=基础-combobox--multiple-playground&viewMode=story`);
    const chips = page.locator('[data-slot="combobox-chips"]');
    const chipHeight = await chips.evaluate(n => n.getBoundingClientRect().height);
    await page.getByRole('button',{name:'移除React'}).click();
    expect(await chips.evaluate(n => n.getBoundingClientRect().height)).toBe(chipHeight);
    await page.goto('/docs/components/date-picker');
    const calendar = preview.locator('[data-slot="calendar"]');
    const calendarHeight = await calendar.evaluate(n => n.getBoundingClientRect().height);
    for (let month=0; month<12; month++) {
      await calendar.getByRole('button', { name: /previous month|上个月|上一月|上個月/i }).click();
      expect(await calendar.evaluate(n => n.getBoundingClientRect().height)).toBe(calendarHeight);
    }
    await page.goto('/docs/components/code-block');
    const copyCode = preview.getByRole('button',{name:'复制代码',exact:true});
    const copyWidth = await copyCode.evaluate(n => n.getBoundingClientRect().width);
    await copyCode.click();
    const copiedCode = preview.getByRole('button',{name:'代码已复制',exact:true});
    await expect(copiedCode).toBeVisible();
    expect(await copiedCode.evaluate(n => n.getBoundingClientRect().width)).toBe(copyWidth);
    const settingsStory = '复杂-settingssection-设置分组--interactive';
    await page.goto(`${storybookUrl}/iframe.html?id=${settingsStory}&viewMode=story&globals=theme:${theme};density:${density}`);
    const settingsDemo = page.locator('[data-slot="settings-section"]').locator('..');
    const settingsHeight = await settingsDemo.evaluate(n => n.getBoundingClientRect().height);
    const saveSettings = settingsDemo.getByRole('button',{name:'保存设置',exact:true});
    const saveWidth = await saveSettings.evaluate(n => n.getBoundingClientRect().width);
    await saveSettings.click();
    const savedSettings = settingsDemo.getByRole('button',{name:'已保存',exact:true});
    await expect(savedSettings).toBeDisabled();
    expect(await savedSettings.evaluate(n => n.getBoundingClientRect().width)).toBe(saveWidth);
    expect(await settingsDemo.evaluate(n => n.getBoundingClientRect().height)).toBe(settingsHeight);

  });
}
