import type { Page } from '@playwright/test';
import {
  neutralColorLabels,
  primaryColorLabels,
} from '../apps/lab/src/theme-color-labels';

export function densityField(page: Page) {
  return page.locator('[data-slot="popover-content"]').getByLabel('界面密度数值', { exact: true });
}

export async function chooseThemeDensity(page: Page, density: 'compact' | 'comfortable') {
  await page.getByRole('button', { name: '主题', exact: true }).click();
  const field = densityField(page);
  await field.fill(density === 'comfortable' ? '100' : '50');
  await field.press('Tab');
  await page.keyboard.press('Escape');
}
export async function chooseThemeMode(page: Page, mode: 'dark' | 'light' | 'system') {
  await page.getByRole('button', { name: '主题', exact: true }).click();
  await page
    .locator('[data-slot="popover-content"]')
    .getByRole('button', {
      name: mode === 'dark' ? '深色' : mode === 'light' ? '浅色' : '跟随系统',
      exact: true,
    })
    .click();
  await page.keyboard.press('Escape');
}
export async function chooseThemePalette(page: Page, role: 'primary' | 'neutral', color: string) {
  await page.getByRole('button', { name: '主题', exact: true }).click();
  await page.getByRole('button', { name: role === 'primary' ? /^主色 / : /^底色色系 / }).click();
  const label =
    role === 'primary'
      ? (primaryColorLabels[color] ?? color[0].toUpperCase() + color.slice(1))
      : (neutralColorLabels[color] ?? color[0].toUpperCase() + color.slice(1));
  await page
    .getByRole('menuitemradio', {
      name: label,
      exact: true,
    })
    .click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
}
