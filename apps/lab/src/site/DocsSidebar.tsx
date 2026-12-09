import { useEffect, useId, useRef, useState, type ComponentType } from 'react';
import { useSearchParams } from 'react-router';
import {
  Bell,
  BookOpen,
  ChevronDown,
  Compass,
  FileCode2,
  Folder,
  Grid2X2,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  MousePointerClick,
  Palette,
  Search,
  SlidersHorizontal,
  Table2,
  Terminal,
  TextCursorInput,
  X,
} from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Kbd,
  ScrollArea,
} from '@ringkits/ui/basic';
import { componentCategories, docs, pages, directoryHref } from './docs-data';
import { SiteLink } from './SiteLink';
import { sitePath } from '../routes';
import type { DocSummary } from './docs-types';
import { matchesDoc } from './doc-search';
import { designSystemSection, designSystemSlug, isDesignSystemPage } from './design-system-pages';

const categoryIcons: Record<
  string,
  ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>
> = {
    actions: MousePointerClick,
    forms: TextCursorInput,
    selection: SlidersHorizontal,
    navigation: Compass,
    layout: LayoutGrid,
    overlays: Layers,
    feedback: Bell,
    data: Table2,
    content: FileCode2,
    editors: Terminal,
  };

export function DocsSidebar({
  current,
  mobile = false,
  onNavigate,
}: {
  current: string;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const navigationId = useId();
  const [params] = useSearchParams();
  const directoryCategory = current === 'components' ? params.get('category') : null;
  const defaultDirectoryCategory = directoryCategory || componentCategories[0]?.category;
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() => {
    const activeCategory =
      pages.get(current)?.component?.category ??
      (current === 'components' ? defaultDirectoryCategory : undefined);
    return Object.fromEntries(
      componentCategories.map(({ category }) => [category, category !== activeCategory]),
    );
  });
  const [guidesOpen, setGuidesOpen] = useState(
    Boolean(pages.get(current)) && !pages.get(current)?.component && !isDesignSystemPage(current),
  );
  const [designOpen, setDesignOpen] = useState(isDesignSystemPage(current));
  const currentLink = useRef<HTMLAnchorElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const revealCurrent = () => {
    if (!viewport.current || !currentLink.current) return;
    const bounds = viewport.current.getBoundingClientRect();
    const link = currentLink.current.getBoundingClientRect();
    if (link.top < bounds.top) viewport.current.scrollBy({ top: link.top - bounds.top });
    else if (link.bottom > bounds.bottom)
      viewport.current.scrollBy({ top: link.bottom - bounds.bottom });
  };
  const normalized = query.trim().toLowerCase();
  const matches = (page: DocSummary) => matchesDoc(page, query);

  useEffect(() => {
    if (mobile) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInput.current?.focus();
        searchInput.current?.select();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobile]);

  useEffect(() => {
    const page = pages.get(current);
    if (page?.component) {
      setCollapsed((previous) => ({ ...previous, [page.component!.category]: false }));
      setGuidesOpen(false);
    } else if (current === 'components') {
      setCollapsed(
        Object.fromEntries(
          componentCategories.map(({ category }) => [
            category,
            category !== defaultDirectoryCategory,
          ]),
        ),
      );
      setGuidesOpen(false);
    } else setGuidesOpen(Boolean(page) && !isDesignSystemPage(current));
    setDesignOpen(isDesignSystemPage(current));
    const frame = requestAnimationFrame(revealCurrent);
    return () => cancelAnimationFrame(frame);
  }, [current, defaultDirectoryCategory]);
  const guideSections = docs.sections
    .filter((section) => !section.collection && section.title !== designSystemSection)
    .map((section) => ({
      ...section,
      items: section.slugs.map((slug) => pages.get(slug)!).filter(matches),
    }))
    .filter((section) => section.items.length);
  const designItems = docs.pages.filter((page) => page.section === designSystemSection && matches(page));
  const matchedCategories = componentCategories
    .map((section) => ({ ...section, matchedItems: section.items.filter(matches) }))
    .filter((section) => section.matchedItems.length > 0);
  return (
    <aside
      id={mobile ? undefined : 'docs-sidebar'}
      className={mobile ? 'docs-sidebar docs-sidebar-mobile' : 'docs-sidebar docs-sidebar-desktop'}
      aria-label="文档导航"
    >
      <div className="docs-filter">
        <InputGroup>
          <InputGroupAddon>
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            ref={searchInput}
            aria-label="搜索文档与组件"
            placeholder="搜索文档与组件…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <InputGroupAddon align="inline-end">
            {query ? (
              <InputGroupButton
                size="icon-xs"
                aria-label="清除文档搜索"
                onClick={() => setQuery('')}
              >
                <X aria-hidden="true" />
              </InputGroupButton>
            ) : (
              !mobile && <Kbd aria-hidden="true">Ctrl K</Kbd>
            )}
          </InputGroupAddon>
        </InputGroup>
      </div>
      <ScrollArea
        className="docs-nav-scroll min-h-0"
        viewportProps={{ ref: viewport, className: 'overscroll-contain' }}
      >
        <nav className="docs-nav" aria-label="文档导航">
          <div className="docs-nav-group">
            <SiteLink
              className="docs-directory-link"
              href={sitePath('docs/components')}
              aria-current={current === 'components' && !directoryCategory ? 'page' : undefined}
              onClick={onNavigate}
            >
              <Grid2X2 className="docs-nav-icon size-4" aria-hidden="true" />
              <span className="docs-nav-label">组件库</span>
            </SiteLink>
            {!!guideSections.length && (
              <Collapsible
                className="docs-collection docs-guide-collection"
                open={normalized ? true : guidesOpen}
                onOpenChange={(isOpen) => {
                  if (!normalized) setGuidesOpen(isOpen);
                }}
              >
                <CollapsibleTrigger className="docs-collection-trigger">
                  <BookOpen className="docs-nav-icon size-4" aria-hidden="true" />
                  <span className="docs-nav-label">文档</span>
                  <ChevronDown className="docs-disclosure size-3" aria-hidden="true" />
                </CollapsibleTrigger>
                <CollapsibleContent keepMounted>
                  <div className="docs-guide-links">
                    {guideSections.map((section) => {
                      const headingId = `${navigationId}-${section.slugs[0]}`;
                      return (
                        <div key={headingId}>
                          <h3 id={headingId} className="docs-guide-heading">
                            {section.title}
                          </h3>
                          <ul aria-labelledby={headingId} className="docs-guide-list">
                            {section.items.map((page) => (
                              <li key={page.slug}>
                                <SiteLink
                                  ref={page.slug === current ? currentLink : undefined}
                                  href={sitePath(`docs/${page.slug}`)}
                                  aria-current={page.slug === current ? 'page' : undefined}
                                  onClick={onNavigate}
                                >
                                  {page.title}
                                </SiteLink>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}
            {!!designItems.length && (
              <Collapsible
                className="docs-collection docs-guide-collection"
                open={Boolean(normalized) || designOpen}
                onOpenChange={(next) => {
                  if (!normalized) setDesignOpen(next);
                }}
              >
                <CollapsibleTrigger className="docs-collection-trigger">
                  <Palette className="docs-nav-icon size-4" aria-hidden="true" />
                  <span className="docs-nav-label">{designSystemSection}</span>
                  <ChevronDown className="docs-disclosure size-3" aria-hidden="true" />
                </CollapsibleTrigger>
                <CollapsibleContent keepMounted>
                  <div className="docs-category-items">
                    {designItems.map((page) => (
                      <SiteLink
                        key={page.slug}
                        ref={page.slug === current ? currentLink : undefined}
                        href={sitePath(`docs/${page.slug}`)}
                        aria-current={page.slug === current ? 'page' : undefined}
                        onClick={onNavigate}
                      >
                        {page.slug === designSystemSlug ? '总览' : page.title}
                      </SiteLink>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}
            {mobile && !normalized && (
              <SiteLink
                className="docs-directory-link"
                href={sitePath('templates')}
                aria-current={current === 'templates' ? 'page' : undefined}
                onClick={onNavigate}
              >
                <LayoutTemplate className="docs-nav-icon size-4" aria-hidden="true" />
                <span className="docs-nav-label">工作台</span>
              </SiteLink>
            )}
          </div>
          {!!matchedCategories.length && (
            <div className="docs-nav-group docs-nav-components">
              {matchedCategories.map((section) => {
                const items = section.matchedItems;
                const Icon = categoryIcons[section.category] ?? Folder;
                return (
                  <Collapsible
                    className="docs-collection"
                    key={section.category}
                    data-collection={section.collection}
                    data-category={section.category}
                    open={normalized ? true : !collapsed[section.category]}
                    onOpenChange={(isOpen) => {
                      if (!normalized) {
                        setCollapsed((previous) => ({ ...previous, [section.category]: !isOpen }));
                      }
                    }}
                  >
                    <CollapsibleTrigger className="docs-collection-trigger">
                      <Icon className="docs-nav-icon size-4" aria-hidden="true" />
                      <span className="docs-nav-label">{section.title}</span>
                      <small className="docs-nav-count" aria-hidden="true">
                        {items.length}
                      </small>
                      <ChevronDown className="docs-disclosure size-3" aria-hidden="true" />
                    </CollapsibleTrigger>
                    <CollapsibleContent
                      keepMounted
                      onTransitionEnd={(event) => {
                        if (
                          event.target === event.currentTarget &&
                          event.currentTarget.hasAttribute('data-open') &&
                          event.currentTarget.contains(currentLink.current)
                        ) {
                          revealCurrent();
                        }
                      }}
                    >
                      <div className="docs-category-items">
                        {directoryCategory === section.category && (
                          <SiteLink
                            className="docs-category-link"
                            ref={currentLink}
                            href={sitePath(directoryHref(section.collection, section.category))}
                            aria-current="location"
                            onClick={onNavigate}
                          >
                            浏览{section.title}
                          </SiteLink>
                        )}
                        {items.map((page) => (
                          <SiteLink
                            key={page.slug}
                            ref={page.slug === current ? currentLink : undefined}
                            href={sitePath(`docs/${page.slug}`)}
                            aria-current={page.slug === current ? 'page' : undefined}
                            onClick={onNavigate}
                          >
                            {page.title}
                          </SiteLink>
                        ))}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}
            </div>
          )}
          {!guideSections.length &&
            !designItems.length &&
            !docs.pages.some((page) => page.component && matches(page)) && (
              <p className="docs-search-empty">没有匹配的文档或组件。</p>
            )}
        </nav>
      </ScrollArea>
    </aside>
  );
}
