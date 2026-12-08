import { useEffect, useState } from 'react';
import type { ThemeDensity } from '@ringkits/ui/basic';
import { readThemeMode, readThemeDensity, readThemeColors } from '../theme-preferences';
import { readThemeAdjustments } from '../theme-adjustments';

/** Template preferences use the same theme source and token values as the site. */
export function useExamplePrefs(title: string) {
  const [theme, setTheme] = useState(readThemeMode);
  const [colors] = useState(readThemeColors);
  const [density, setDensity] = useState<ThemeDensity>(readThemeDensity);
  const [adjustments] = useState(readThemeAdjustments);
  useEffect(() => {
    document.title = title;
    try {
      localStorage.setItem('ring-theme', theme);
      localStorage.setItem('ring-density', String(density));
    } catch {
      /* Session preferences remain usable. */
    }
  }, [theme, density, title]);
  return { theme, setTheme, density, setDensity, colors, adjustments };
}
