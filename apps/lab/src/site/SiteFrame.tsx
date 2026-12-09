import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpen, CircleDot, Menu, X } from 'lucide-react';
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  RingThemeProvider,
  ScrollArea,
  TooltipProvider,
} from '@ringkits/ui/basic';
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
import { designSystemSlug } from './design-system-pages';

const MobileDocsSidebar = lazy(() =>
  import('./DocsSidebar').then(({ DocsSidebar }) => ({ default: DocsSidebar })),
);

export const repository = 'https://github.com/ringkits/ui';
export const siteBase = import.meta.env.BASE_URL;
export const storybookUrl = (
  import.meta.env.VITE_STORYBOOK_URL ||
  (import.meta.env.PROD ? `${siteBase}storybook` : 'http://127.0.0.1:6006')
).replace(/\/$/, '');
export const storyLink = (storyId: string, query = '') =>
  `${storybookUrl}/?path=/story/${encodeURIComponent(storyId)}${query}`;

export type SiteSection = 'home' | 'docs' | 'components' | 'design' | 'templates';

const navigation: Array<{ id: SiteSection; label: string; href: string }> = [
  { id: 'components', label: '组件', href: sitePath('docs/components') },
  { id: 'design', label: '设计系统', href: sitePath('docs/' + designSystemSlug) },
  { id: 'docs', label: '使用指南', href: sitePath('docs/introduction') },
  { id: 'templates', label: '工作台', href: sitePath('templates') },
];

type FooterLink = { label: string; href: string; external?: boolean; raw?: boolean };

const footerColumns: Array<{ heading: string; links: FooterLink[] }> = [
  {
    heading: '设计系统',
    links: [
      { label: '设计系统总览', href: sitePath('docs/' + designSystemSlug) },
      { label: '颜色与表面', href: sitePath(`docs/${designSystemSlug}/surfaces`) },
      { label: '尺度与圆角', href: sitePath(`docs/${designSystemSlug}/geometry`) },
      { label: '焦点与状态', href: sitePath(`docs/${designSystemSlug}/focus`) },
      { label: '主题配置', href: sitePath('docs/theming') },
    ],
  },
  {
    heading: '组件与指南',
    links: [
      { label: '全部组件', href: sitePath('docs/components') },
      { label: '项目介绍', href: sitePath('docs/introduction') },
      { label: '安装与引入', href: sitePath('docs/installation') },
      { label: '快速开始', href: sitePath('docs/getting-started') },
      { label: '页面组合', href: sitePath('docs/composition') },
    ],
  },
  {
    heading: '开发与资源',
    links: [
      { label: '工作台模板', href: sitePath('templates') },
      { label: '与 AI 协作', href: sitePath('docs/ai') },
      { label: 'llms.txt', href: sitePath('llms.txt'), raw: true },
      { label: 'Storybook', href: storybookUrl, external: true },
      { label: 'GitHub', href: repository, external: true },
    ],
  },
];

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export function SiteFooter({ variant = 'page' }: { variant?: 'page' | 'docs' }) {
  return (
    <footer className={`site-footer ${variant === 'docs' ? 'site-footer-docs' : ''}`}>
      <div className={variant === 'docs' ? 'site-footer-docs-inner' : 'site-container site-footer-inner'}>
        <div className="site-footer-grid">
          <div className="site-footer-brand">
            <div className="site-footer-brand-top">
              <div className="site-footer-brand-head">
                <SiteLink href={siteBase} className="site-logo">
                  <CircleDot className="size-4" aria-hidden="true" />
                  <span>Ring UI</span>
                </SiteLink>
              </div>
              <p className="site-footer-tagline">
                面向桌面工作面的 React 组件与设计系统，基于 Base UI 与 Tailwind CSS 4。
              </p>
              <div className="site-footer-social">
                <a href={repository} target="_blank" rel="noreferrer" aria-label="GitHub">
                  <GitHubIcon className="size-4" />
                </a>
                <a href={storybookUrl} target="_blank" rel="noreferrer" aria-label="Storybook">
                  <BookOpen className="size-4" aria-hidden="true" />
                </a>
              </div>
            </div>
            <p className="site-footer-credit">RingKits · v{version} · MIT</p>
          </div>
          <div className="site-footer-columns">
            {footerColumns.map((column) => (
              <nav key={column.heading} aria-label={column.heading} className="site-footer-col">
                <h2 className="site-footer-heading">{column.heading}</h2>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a href={link.href} target="_blank" rel="noreferrer">
                          {link.label}
                        </a>
                      ) : link.raw ? (
                        <a href={link.href}>{link.label}</a>
                      ) : (
                        <SiteLink href={link.href}>{link.label}</SiteLink>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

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

function MobileNavigation({ current }: { current: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger
        ref={trigger}
        render={<Button variant="ghost" size="icon-sm" className="site-mobile-trigger" />}
        aria-label="文档与组件目录"
      >
        <Menu aria-hidden="true" />
      </DrawerTrigger>
      <DrawerContent
        side="left"
        className="site-nav-drawer"
        showCloseButton={false}
        finalFocus={trigger}
      >
        <DrawerHeader className="flex-row items-center justify-between">
          <DrawerTitle>站点目录</DrawerTitle>
          <DrawerClose render={<Button variant="ghost" size="icon-sm" aria-label="关闭站点目录" />}>
            <X aria-hidden="true" />
          </DrawerClose>
        </DrawerHeader>
        <Suspense fallback={null}>
          <MobileDocsSidebar current={current} mobile onNavigate={() => setOpen(false)} />
        </Suspense>
      </DrawerContent>
    </Drawer>
  );
}

/** Shared chrome for the homepage, unified documentation and templates. */
export function SiteFrame({
  section,
  title,
  children,
  footer = true,
  className = '',
  currentDoc = '',
}: {
  section: SiteSection;
  title: string;
  children: ReactNode;
  footer?: boolean;
  className?: string;
  currentDoc?: string;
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
                <MobileNavigation current={currentDoc || (section === 'templates' ? 'templates' : '')} />
                <div className="site-brand">
                  <SiteLink href={siteBase} className="site-logo" aria-label="Ring UI 首页">
                    <CircleDot className="size-5" aria-hidden="true" />
                    <span>Ring UI</span>
                  </SiteLink>
                  <span className="site-version">v{version}</span>
                </div>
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
                  <span className="site-tools-divider" aria-hidden="true" />
                  <a
                    className="site-icon-link"
                    href={storybookUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Storybook 组件调试"
                    title="Storybook"
                  >
                    <BookOpen className="size-4" aria-hidden="true" />
                  </a>
                  <a
                    className="site-icon-link"
                    href={repository}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub 源码"
                    title="GitHub"
                  >
                    <GitHubIcon className="size-4" />
                  </a>
                </div>
              </div>
            </header>
            {children}
            {footer && <SiteFooter variant="page" />}
          </div>
        </ScrollArea>
      </TooltipProvider>
    </RingThemeProvider>
  );
}
