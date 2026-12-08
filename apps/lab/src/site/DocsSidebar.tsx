import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { BookOpen, ChevronDown, Folder, Grid2X2, Search, X } from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  ScrollArea,
} from '@ringkits/ui/basic';
import { componentCategories, docs, pages, directoryHref } from './docs-data';
import { SiteLink } from './SiteLink';
import { sitePath } from '../routes';
import type { DocSummary } from './docs-types';
import { matchesDoc } from './doc-search';

export function DocsSidebar({
  current,
  open,
  onNavigate,
}: {
  current: string;
  open: boolean;
  onNavigate: () => void;
}) {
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
    !pages.get(current)?.component && current !== 'components',
  );
  const currentLink = useRef<HTMLAnchorElement>(null);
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
    } else setGuidesOpen(true);
    const frame = requestAnimationFrame(revealCurrent);
    return () => cancelAnimationFrame(frame);
  }, [current, defaultDirectoryCategory]);
  const guideSections = docs.sections
    .filter((section) => !section.collection)
    .map((section) => ({
      ...section,
      items: section.slugs.map((slug) => pages.get(slug)!).filter(matches),
    }))
    .filter((section) => section.items.length);
  return (
    <aside
      id="docs-sidebar"
      className={`docs-sidebar ${open ? 'is-open' : ''}`}
      aria-label="文档导航"
    >
      <div className="docs-filter">
        <InputGroup>
          <InputGroupAddon>
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="搜索文档与组件"
            placeholder="查找文档与组件…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label="清除文档搜索"
                onClick={() => setQuery('')}
              >
                <X aria-hidden="true" />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      </div>
      <ScrollArea
        className="docs-nav-scroll min-h-0"
        viewportProps={{ ref: viewport, className: 'overscroll-contain' }}
      >
        <nav className="docs-nav" aria-label="文档导航">
          <SiteLink
            className="docs-directory-link"
            href={sitePath('docs/components')}
            aria-current={current === 'components' && !directoryCategory ? 'page' : undefined}
            onClick={onNavigate}
          >
            <Grid2X2 className="size-3.5" aria-hidden="true" />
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
                <BookOpen className="size-3.5" aria-hidden="true" />
                <span className="docs-nav-label">文档</span>
                <ChevronDown className="docs-disclosure size-3" aria-hidden="true" />
              </CollapsibleTrigger>
              <CollapsibleContent keepMounted>
                <div className="docs-guide-links">
                  {guideSections.map((section) => {
                    const headingId = `docs-guide-${section.slugs[0]}`;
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
          {componentCategories.map((section) => {
            const items = section.items.filter(matches);
            if (!items.length) return null;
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
                  <Folder className="size-3.5" aria-hidden="true" />
                  <span className="docs-nav-label">{section.title}</span>
                  <small className="docs-nav-count" aria-hidden="true">{items.length}</small>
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
          {!guideSections.length && !docs.pages.some((page) => page.component && matches(page)) && (
            <p className="docs-search-empty">没有匹配的文档或组件。</p>
          )}
        </nav>
      </ScrollArea>
    </aside>
  );
}
