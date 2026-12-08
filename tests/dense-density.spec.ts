import { expect, test } from '@playwright/test';

function popupMotion(element: Element) {
  const style = getComputedStyle(element);
  const probe = document.createElement('span');
  probe.style.animationDelay = 'var(--rui-motion-duration)';
  element.append(probe);
  const durationToken = getComputedStyle(probe).animationDelay;
  probe.remove();
  return {
    duration: style.transitionDuration,
    durationToken,
    scale: style.getPropertyValue('--rui-motion-popup-scale').trim(),
    easing: style.transitionTimingFunction,
  };
}

for (const density of ['compact', 'comfortable', 'dense'] as const) {
  test(`${density}: menus keep concentric popup geometry and keyboard behavior`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript((value) => localStorage.setItem('ring-density', value), density);
    await page.goto('/docs/components/dropdown-menu');
    const trigger = page
      .getByTestId('site-component-preview')
      .getByRole('button', { name: '任务操作', exact: true });
    await trigger.click();
    const popup = page.locator('[data-slot=dropdown-menu-content]');
    await expect(popup).toHaveCSS('border-radius', '8px');
    await expect(popup).toHaveCSS('padding-top', '4px');
    const item = popup.locator('[data-slot=dropdown-menu-item]').first();
    await expect(item).toHaveCSS('border-radius', '4px');
    await expect(item).toHaveCSS(
      'padding-left',
      { compact: '16px', comfortable: '20px', dense: '12px' }[density],
    );
    await expect(item).toHaveCSS(
      'height',
      { compact: '32px', comfortable: '36px', dense: '24px' }[density],
    );
    await expect(popup.locator('[data-slot=dropdown-menu-separator]').first()).toHaveCSS(
      'margin-left',
      '0px',
    );
    const embeddedTrigger = page
      .frameLocator('.docs-examples iframe[title="条目 · 普通操作"]')
      .getByRole('button', { name: '任务操作', exact: true });
    await expect(embeddedTrigger).toHaveAttribute('aria-expanded', 'false');
    await expect(popup).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(popup.getByRole('menuitem').first()).toBeFocused();
    const motion = await popup.evaluate(popupMotion);
    expect(motion.durationToken).toBe('0s');
    expect(Number.parseFloat(motion.duration)).toBeLessThan(0.001);
    expect(motion.scale).toBe('1');
    const highlighted = await item.evaluate((el) => {
      const probe = document.createElement('div');
      probe.style.backgroundColor = 'var(--rui-hover)';
      document.body.append(probe);
      const hover = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return { item: getComputedStyle(el).backgroundColor, hover };
    });
    expect(highlighted.item).toBe(highlighted.hover);
    await page.keyboard.press('Escape');
    await expect(popup).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
}

test('menu popup uses motion tokens when motion is allowed', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/docs/components/dropdown-menu');
  const trigger = page.getByRole('button', { name: '任务操作', exact: true });
  await trigger.click();
  const popup = page.locator('[data-slot=dropdown-menu-content]');
  await expect(popup).toBeVisible();
  const motion = await popup.evaluate(popupMotion);
  expect(motion.durationToken).toBe('0.15s');
  expect(Number(motion.scale)).toBe(0.96);
  expect(motion.duration).toBe(motion.durationToken);
  expect(motion.easing).toContain('cubic-bezier');
  await expect(popup).toHaveCSS('padding-top', '4px');
});
