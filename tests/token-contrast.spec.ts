import { expect, test } from '@playwright/test';
import { composite, contrastRatio, tokenColor } from '../scripts/token-contrast.mjs';

const color = (components: number[], alpha = 1) => ({
  $type: 'color',
  $value: { colorSpace: 'srgb', components, alpha },
});
test('contrast uses painted alpha rather than treating translucent ink as solid', () => {
  expect(contrastRatio([1, 1, 1, 0], [0, 0, 0, 1])).toBe(1);
  expect(contrastRatio([1, 1, 1, 1], [0, 0, 0, 1])).toBe(21);
  expect(contrastRatio([0, 0, 0, 0.5], [1, 1, 1, 1])).toBeCloseTo(3.977, 2);
});
test('translucent selection is composed against the actual raised surface', () => {
  expect(composite([0, 96 / 255, 226 / 255, 195 / 255], [1, 1, 1, 1])[3]).toBe(1);
  const ratio = contrastRatio([1, 1, 1, 1], [0, 96 / 255, 226 / 255, 195 / 255], [1, 1, 1, 1]);
  expect(ratio).toBeGreaterThan(3);
  expect(ratio).toBeLessThan(4.5);
});
test('component and surface-style aliases resolve in the requested theme', () => {
  const fixture = {
    themes: { dark: { bg: color([0, 0, 0]) }, light: { bg: color([1, 1, 1]) } },
    surfaceStyles: { tactile: { fill: { $value: '{themes.dark.bg}' } } },
    components: { code: { surface: { $value: '{surfaceStyles.tactile.fill}' } } },
  };
  expect(tokenColor(fixture, fixture.components.code.surface, 'dark')).toEqual([0, 0, 0, 1]);
  expect(tokenColor(fixture, fixture.components.code.surface, 'light')).toEqual([1, 1, 1, 1]);
});
test('contrast rejects cyclic or non-color aliases instead of producing false passes', () => {
  const fixture = { themes: { dark: { bad: { $value: '{themes.dark.bad}' } } } };
  expect(() => tokenColor(fixture, fixture.themes.dark.bad, 'dark')).toThrow(/Cyclic/);
  expect(() => tokenColor({}, { $value: 24 }, 'dark')).toThrow(/sRGB/);
});
