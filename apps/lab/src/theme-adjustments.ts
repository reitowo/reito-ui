import type { ThemeScale, ThemeSurfaceStyle } from '@ringkits/ui/basic';
import { themeScaleParameters } from '../../../packages/ui/src/basic/theme-parameter';

export type ThemeAdjustments = {
  scale: ThemeScale;
  radius?: number;
  surfaceStyle?: ThemeSurfaceStyle;
};
export function readThemeAdjustments(): ThemeAdjustments {
  const result: ThemeAdjustments = { scale: {} };
  try {
    const saved = JSON.parse(localStorage.getItem('ring-theme-adjustments') ?? '{}');
    for (const { key, min, max } of themeScaleParameters) {
      const value = saved?.scale?.[key];
      if (typeof value === 'number' && Number.isFinite(value))
        result.scale[key] = Math.max(min, Math.min(max, value));
    }
    if (typeof saved?.radius === 'number' && Number.isFinite(saved.radius))
      result.radius = Math.max(0, Math.min(1.25, saved.radius));
    if (saved?.surfaceStyle === 'card' || saved?.surfaceStyle === 'tactile')
      result.surfaceStyle = saved.surfaceStyle;
  } catch {
    /* Invalid saved adjustments fall back to shared defaults. */
  }
  return result;
}
