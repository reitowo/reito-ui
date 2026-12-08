import { useEffect, useState, type ReactNode } from 'react';
import { Code2, ExternalLink, CircleDot } from 'lucide-react';
import { RingThemeProvider, ScrollArea, TooltipProvider } from '@ringkits/ui/basic';
import {
  ThemeControls,
  useDensityPreferences,
  useThemePreferences,
  useThemeAdjustmentPreferences,
} from '../ThemeControls';
import { readThemeMode } from '../theme-preferences';
import { sitePath } from '../routes';
import { version } from '../../package.json';
import './site.css';
import { SiteLink } from './SiteLink';

export const repository = 'https://github.com/reitowo/reito-ui';
export const siteBase = import.meta.env.BASE_URL;
export const storybookUrl = (
  import.meta.env.VITE_STORYBOOK_URL ||
  (import.meta.env.PROD ? `${siteBase}storybook` : 'http://127.0.0.1:6006')
).replace(/\/$/, '');
export const storyLink = (storyId: string, query = '') =>
  `${storybookUrl}/?path=/story/${encodeURIComponent(storyId)}${query}`;

export type SiteSection = 'home' | 'docs' | 'templates';

const navigation: Array<{ id: SiteSection | 'templates'; label: string; href: string }> = [
  { id: 'docs', label: '组件', href: sitePath('docs/components') },
  { id: 'templates', label: '工作台', href: sitePath('templates') },
];

function usePersistedMode() {
  const [mode, setMode] = useState(readThemeMode);
  useEffect(() => {
    try {
      localStorage.setItem('ring-theme', mode);
    } catch {
      /* Session theme remains available. */
    }
  }, [mode]);
  return [mode, setMode] as const;
}

/** Shared chrome for the homepage, unified documentation and templates. */
export function SiteFrame({
  section,
  title,
  children,
  footer = true,
  className = '',
}: {
  section: SiteSection;
  title: string;
  children: ReactNode;
  footer?: boolean;
  className?: string;
}) {
  const [density, setDensity] = useDensityPreferences();
  const [colors, setColors] = useThemePreferences();
  const [mode, setMode] = usePersistedMode();
  const [adjustments, setAdjustments] = useThemeAdjustmentPreferences();
  useEffect(() => {
    document.title = title;
  }, [title]);
  return (
    <RingThemeProvider
      root
      mode={mode}
      density={density}
      colors={colors}
      scale={adjustments.scale}
      surfaceStyle={adjustments.surfaceStyle}
      radius={adjustments.radius === undefined ? undefined : `${adjustments.radius}rem`}
    >
      <TooltipProvider>
        <ScrollArea
          className="h-dvh"
          data-site-scroll
          viewportProps={{ className: 'relative overscroll-y-contain' }}
        >
          <div className={`ring-root site-page ${className}`} data-site-section={section}>
            <a className="site-skip" href="#site-main">
              跳到主要内容
            </a>
            <header className="site-header">
              <div className="site-header-inner">
                <SiteLink href={siteBase} className="site-logo" aria-label="Ring UI 首页">
                  <CircleDot className="size-5" aria-hidden="true" />
                  <span>Ring UI</span>
                  <span className="site-version">{version}</span>
                </SiteLink>
                <nav aria-label="主导航" className="site-nav">
                  {navigation.map((item) => (
                    <SiteLink
                      key={item.id}
                      href={item.href}
                      aria-current={item.id === section ? 'page' : undefined}
                    >
                      {item.label}
                    </SiteLink>
                  ))}
                </nav>
                <div className="site-tools">
                  <ThemeControls
                    colors={colors}
                    onChange={setColors}
                    mode={mode}
                    onModeChange={setMode}
                    density={density}
                    onDensityChange={setDensity}
                    adjustments={adjustments}
                    onAdjustmentsChange={setAdjustments}
                  />
                  <a
                    className="site-icon-link"
                    href={repository}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub 源码"
                  >
                    <Code2 className="size-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </header>
            {children}
            {footer && (
              <footer className="site-footer">
                <div className="site-container site-footer-inner">
                  <SiteLink href={siteBase} className="site-logo">
                    <CircleDot className="size-4" aria-hidden="true" />
                    Ring UI
                  </SiteLink>
                  <nav aria-label="页脚" className="site-footer-links">
                    <SiteLink href={sitePath('docs/introduction')}>文档</SiteLink>
                    <SiteLink href={sitePath('docs/components')}>组件</SiteLink>
                    <SiteLink href={sitePath('docs/ai')}>与 AI 协作</SiteLink>
                    <a href={sitePath('llms.txt')}>llms.txt</a>
                    <a href={repository} target="_blank" rel="noreferrer">
                      GitHub
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  </nav>
                </div>
              </footer>
            )}
          </div>
        </ScrollArea>
      </TooltipProvider>
    </RingThemeProvider>
  );
}
