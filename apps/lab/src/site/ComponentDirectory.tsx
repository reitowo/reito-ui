import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigationType, useSearchParams } from 'react-router';
import { Check, MessageSquare, Search, X } from 'lucide-react';
import {
  Badge,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@ringkits/ui/basic';
import { componentCategories, docs, componentPages } from './docs-data';
import { ComponentCard } from './ComponentCard';
import { matchesDoc } from './doc-search';
import { additionalEnabled } from './additional/enabled';
import type { ReviewState } from './additional/model';

const DirectoryReviewAddon = import.meta.env.DEV
  ? lazy(() => import('./additional/DirectoryReviewAddon'))
  : null;

const categories = componentCategories.map(({ category, title }) => ({ id: category, label: title }));
const purposes = [{ id: 'all', label: '全部用途' }, ...categories];
const purposeOptions = purposes.map(({ id, label }) => ({ value: id, label }));
const returningTo = new Map<string, string>();

function reviewMatches(componentId: string, filter: string, state: ReviewState | null) {
  if (!state || !filter || filter === '全部状态') return true;
  const record = state[componentId] ?? { decision: '待讨论', notes: [] };
  if (filter === '有待处理备注') return record.notes.some((note) => !note.resolved);
  if (filter === '有备注') return record.notes.length > 0;
  return record.decision === filter;
}

function reviewBadges(componentId: string, state: ReviewState | null): ReactNode {
  const record = state?.[componentId];
  if (!record) return null;
  const open = record.notes.filter((note) => !note.resolved).length;
  if (record.decision !== '想要' && open === 0) return null;
  return (
    <span className="inline-flex items-center gap-1">
      {record.decision === '想要' && (
        <Badge variant="secondary" size="xs" title="想要">
          <Check aria-hidden="true" />
          <span className="sr-only">想要</span>
        </Badge>
      )}
      {open > 0 && (
        <Badge variant="outline" size="xs" title={`${open} 条待处理备注`}>
          <MessageSquare aria-hidden="true" />
          {open}
          <span className="sr-only"> 条待处理备注</span>
        </Badge>
      )}
    </span>
  );
}

export function ComponentDirectory() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigationType = useNavigationType();
  const searchInput = useRef<HTMLInputElement>(null);
  const directory = useRef<HTMLElement>(null);
  const [reviewFilter, setReviewFilter] = useState('全部状态');
  const [reviewState, setReviewState] = useState<ReviewState | null>(null);
  useEffect(() => {
    if (navigationType !== 'POP') return;
    const slug = returningTo.get(location.key);
    if (!slug) return;
    const frame = requestAnimationFrame(() => {
      const link = directory.current?.querySelector<HTMLAnchorElement>(
        `.docs-component-link[href="${CSS.escape(slug)}"]`,
      );
      link?.scrollIntoView({ block: 'center', behavior: 'instant' });
      link?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.key, navigationType]);
  const query = params.get('q') ?? '';
  const candidate = params.get('collection') ?? 'components';
  const collection =
    candidate === 'all' || docs.collections.some((item) => item.id === candidate)
      ? candidate
      : 'components';
  const requested = params.get('category') ?? 'all';
  const category = categories.some((item) => item.id === requested) ? requested : 'all';
  const sections = componentCategories
    .filter(
      (section) =>
        (collection === 'all' || section.collection === collection) &&
        (category === 'all' || section.category === category),
    )
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (page) =>
          matchesDoc(page, query) &&
          (!additionalEnabled || reviewMatches(page.component!.id, reviewFilter, reviewState)),
      ),
    }))
    .filter((section) => section.items.length);
  const resultCount = sections.reduce((total, section) => total + section.items.length, 0);
  const selected = docs.collections.find((item) => item.id === collection);
  const selectedCategory = categories.find((item) => item.id === category);
  const showPurposes = collection === 'components' || collection === 'all';
  function resetFilters() {
    const next = new URLSearchParams(params);
    next.delete('q');
    next.delete('category');
    setParams(next, { replace: true });
    setReviewFilter('全部状态');
    searchInput.current?.focus();
  }
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete('layer');
    if (key === 'collection') {
      next.delete('category');
      if (value === 'components') next.delete(key);
      else next.set(key, value);
    } else if (value && value !== 'all') next.set(key, value);
    else next.delete(key);
    if (key === 'category' && value !== 'all') next.delete('collection');
    setParams(next, { replace: true });
  }

  return (
    <article
      ref={directory}
      className="docs-article docs-directory"
      data-collection={collection}
      aria-labelledby="docs-title"
    >
      <div className="docs-directory-heading">
        <div className="docs-directory-title">
          <h1 id="docs-title">{selectedCategory?.label ?? selected?.label ?? '组件库'}</h1>
          <Badge variant="secondary" role="status" className="docs-directory-count">
            {resultCount} 项
          </Badge>
        </div>
        <div className="docs-directory-filters">
          <InputGroup className="docs-directory-search">
            <InputGroupAddon>
              <Search aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              ref={searchInput}
              aria-label="筛选组件"
              placeholder="筛选组件…"
              value={query}
              onChange={(event) => update('q', event.target.value)}
            />
            {query && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-sm"
                  aria-label="清除组件搜索"
                  onClick={() => {
                    update('q', '');
                    searchInput.current?.focus();
                  }}
                >
                  <X aria-hidden="true" />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
          {showPurposes && (
            <Select
              items={purposeOptions}
              value={category}
              onValueChange={(value) => update('category', value ?? 'all')}
            >
              <SelectTrigger aria-label="用途分类">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {purposes.map(({ id, label }) => (
                  <SelectItem key={id} value={id}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {additionalEnabled && DirectoryReviewAddon && (
            <Suspense fallback={null}>
              <DirectoryReviewAddon
                filter={reviewFilter}
                onFilterChange={setReviewFilter}
                onStateChange={setReviewState}
              />
            </Suspense>
          )}
        </div>
      </div>
      {docs.collections.length > 1 && (
        <div className="docs-directory-tools">
          <div className="docs-collection-filters" role="group" aria-label="内容类型">
            {[{ id: 'all', label: '全部', count: componentPages.length }, ...docs.collections].map(
              (item) => (
                <Button
                  key={item.id}
                  size="sm"
                  variant="ghost"
                  className="docs-collection-tab"
                  aria-pressed={collection === item.id}
                  onClick={() => update('collection', item.id)}
                >
                  {item.label}
                  <span className="docs-filter-count">{item.count}</span>
                </Button>
              ),
            )}
          </div>
        </div>
      )}
      {sections.map((section) => (
        <section
          className="docs-directory-layer"
          data-collection={section.collection}
          data-category={section.category}
          key={`${section.collection}/${section.category}`}
          aria-labelledby={`directory-category-${section.category}`}
        >
          {category === 'all' && (
            <>
              <h2 id={`directory-category-${section.category}`}>{section.title}</h2>
              {section.description && (
                <p className="mt-1 text-sm text-muted-foreground">{section.description}</p>
              )}
            </>
          )}
          <div className="docs-component-grid">
            {section.items.map((page) => (
              <ComponentCard
                key={page.slug}
                page={page}
                badges={additionalEnabled ? reviewBadges(page.component!.id, reviewState) : undefined}
                onNavigate={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  returningTo.set(location.key, event.currentTarget.getAttribute('href')!);
                }}
              />
            ))}
          </div>
        </section>
      ))}
      {!resultCount && (
        <Empty className="docs-directory-empty items-start border border-dashed border-border text-left">
          <EmptyHeader className="items-start text-left">
            <EmptyTitle>没有匹配的组件</EmptyTitle>
            <EmptyDescription>请调整搜索关键词、用途分类或评审状态筛选。</EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="items-start">
            <Button variant="outline" onClick={resetFilters}>
              清除筛选
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </article>
  );
}
