import { expect, test } from '@playwright/test';

const surfaces = [
  { name: 'WorkspacePane', url: '/docs/components/workspace', selector: '[data-slot="workspace-pane-body"]', index: 1 },
  { name: 'ScrollArea', url: '/docs/components/scroll-area', selector: '[data-slot="scroll-area-viewport"]' },
];

for (const theme of ['dark', 'light']) for (const density of ['compact', 'comfortable']) {
  for (const surface of surfaces) test(`${surface.name}: quiet pointer and visible keyboard focus (${theme}/${density})`, async ({ page }, testInfo) => {
    await page.addInitScript(({ theme, density }) => { localStorage.setItem('ring-theme', theme); localStorage.setItem('ring-density', density); }, { theme, density });
    await page.goto(surface.url);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expect(page.locator('html')).toHaveAttribute('data-density', density);
    const viewport = page.getByTestId('site-component-preview').locator(surface.selector).nth(surface.index ?? 0);
    await expect(viewport).toBeVisible();
    await viewport.click({ position: { x: 10, y: 10 } });
    await expect(viewport).toBeFocused();
    await expect(viewport).toHaveCSS('outline-style', 'none');
    await expect(viewport).toHaveCSS('box-shadow', 'none');
    // Navigate out and back through the normal tab order, not a synthetic focus event.
    await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab');
    await expect(viewport).toBeFocused();
    await expect(viewport).toHaveCSS('outline-style', 'solid');
    await expect(viewport).toHaveCSS('outline-width', '1px');
    await expect(viewport).toHaveCSS('outline-offset', '-1px');
    await expect(viewport).toHaveCSS('box-shadow', 'none');
    const rect = await viewport.boundingBox();
    await page.screenshot({ path: testInfo.outputPath('keyboard-focus.png') });
    await page.keyboard.press('Tab');
    await expect(viewport).not.toBeFocused();
    await expect(viewport).toHaveCSS('box-shadow', 'none');
    expect(await viewport.boundingBox()).toEqual(rect);
    // Mouse re-entry after keyboard navigation must also remain quiet.
    await viewport.click({ position: { x: 10, y: 10 } });
    await expect(viewport).toHaveCSS('box-shadow', 'none');
  });
}

test('scroll keys and forced-colors keep the viewport accessible', async ({ page }) => {
  await page.goto('/docs/components/scroll-area');
  const viewport = page.getByTestId('site-component-preview').locator('[data-slot="scroll-area-viewport"]');
  await viewport.click({ position: { x: 10, y: 10 } });
  await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab');
  await expect(viewport).toBeFocused();
  await page.keyboard.press('End');
  await expect.poll(() => viewport.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(viewport).toHaveCSS('outline-style', 'solid');
  await expect(viewport).toHaveCSS('outline-width', '2px');
  await expect(viewport).toHaveCSS('outline-offset', '-2px');
});
