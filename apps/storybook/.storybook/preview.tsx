import { RingThemeProvider, type DensityMode, type ThemeColors, type NeutralPalette } from '@ringkits/ui/basic';
import type { Preview } from '@storybook/react-vite';
import { useLayoutEffect, type ReactNode } from 'react';
import { TooltipProvider } from '../../../packages/ui/src/primitives/tooltip';
import { ComponentDocs } from './docs-page';
import '@ringkits/tokens/css';
import '@ringkits/ui/styles.css';
import '../stories/storybook.css';

function ThemeFrame({ theme, density, primary, neutral, docs, children }: { theme: string; density: string; primary: ThemeColors["primary"]; neutral: NeutralPalette; docs: boolean; children: ReactNode }) {
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.density = density;
    document.documentElement.style.colorScheme = theme;
  }, [theme, density]);
  return <RingThemeProvider root mode={theme as "dark" | "light"} density={density as DensityMode} colors={{primary,neutral}}><TooltipProvider><div className={`ring-root sb-theme-frame${docs ? ' sb-docs-frame' : ''}`} data-theme={theme} data-density={density}>{children}</div></TooltipProvider></RingThemeProvider>;
}

const preview: Preview = {
  tags: ['autodocs'],
  globalTypes: {
    primary: { description: '主操作与选中控件颜色', toolbar: { title: '主色', icon: 'paintbrush', items: ['neutral','blue','green','violet','amber','rose'] } },
    neutral: { description: '工作面中性色系', toolbar: { title: '底色', icon: 'circle', items: ['graphite','gray','zinc','slate','stone','neutral'] } },
    theme: {
      description: '共享语义主题，包含浮层。',
      toolbar: { title: '主题', icon: 'circlehollow', dynamicTitle: true, items: [
        { value: 'dark', title: '深色' }, { value: 'light', title: '浅色' },
      ] },
    },
    density: {
      description: '共享控件高度与间距，保持文字可读。',
      toolbar: { title: '密度', icon: 'component', dynamicTitle: true, items: [
        { value: 'compact', title: '紧凑' }, { value: 'comfortable', title: '舒适' }, { value: 'dense', title: '高密' },
      ] },
    },
  },
  initialGlobals: { theme: 'dark', density: 'compact', primary: 'neutral', neutral: 'graphite' },
  decorators: [(Story, context) => (
    <ThemeFrame theme={String(context.globals.theme)} density={String(context.globals.density)} primary={context.globals.primary as ThemeColors["primary"]} neutral={context.globals.neutral as NeutralPalette} docs={context.viewMode === 'docs'}>
      <Story />
    </ThemeFrame>
  )],
  parameters: {
    layout: 'padded',
    controls: { expanded: true, matchers: { color: /(background|color)$/i, date: /Date$/i } },
    a11y: { test: 'error' },
    options: { storySort: (a, b) => {
      if (a.title !== b.title) {
        const layers = ['基础', '复杂', '内容', '模式'];
        const layer = layers.indexOf(a.title.split('/')[0]) - layers.indexOf(b.title.split('/')[0]);
        return layer || a.title.localeCompare(b.title, 'en', { numeric: true });
      }
      // Props are edited in one Playground; named stories remain useful presets.
      const ranks = [a, b].map(entry => entry.type === 'docs' ? 5
        : entry.id.endsWith('--playground') ? 0
        : entry.id.endsWith('--default') ? 1
        : /总览|对比/.test(entry.name) ? 4
        : /交互示例|交互场景/.test(entry.name) ? 3 : 2);
      return ranks[0] - ranks[1];
    } },
    docs: { page: ComponentDocs },
    backgrounds: { disable: true },
  },
};

export default preview;
