import {
  Children,
  isValidElement,
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import {
  Alert,
  AlertDescription,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  Separator,
  Spinner,
} from '@ringkits/ui/basic';
import { MarkdownContent } from '@ringkits/ui/content';
import type { DocContent, DocSummary } from './docs-types';
import { scrollToHash, sitePath } from '../routes';
import { repository, SiteFooter, SiteFrame, storybookUrl, storyLink } from './SiteFrame';
import { ActionLink, SiteLink } from './SiteLink';
import { pages, order, directoryHref } from './docs-data';
import { DocsSidebar } from './DocsSidebar';
import { ComponentDirectory } from './ComponentDirectory';
import { ComponentExamples, exampleAnchor } from './ComponentExamples';
import { apiPartAnchor, ComponentApi } from './ComponentApi';
import { ComponentTokens } from './ComponentTokens';
import tokenUsageRaw from './token-usage.generated.json';
import { useDocContent } from './use-doc-content';
import { DocCodeBlock } from './DocCodeBlock';
import { DocsReadingControls, type DocsHeading } from './DocsReadingControls';
import { additionalEnabled } from './additional/enabled';
import { designSystemPages, designSystemSlug, isDesignSystemPage } from './design-system-pages';

const ComponentReviewAddon = import.meta.env.DEV
  ? lazy(() => import('./additional/ComponentReviewAddon'))
  : null;
const ComponentPreview = lazy(() => import('./ComponentPreview'));
const DesignSystemPreview = lazy(() => import('./DesignSystemPreview'));
const ThemePlayground = lazy(() =>
  import('./ThemePlayground').then((module) => ({ default: module.ThemePlayground })),
);

const plainText = (text: string) =>
  text
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]*)\*\*/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .trim();
export const headingId = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[\s/]+/g, '-')
    .replace(/[^\p{L}\p{N}_-]/gu, '')
    .replace(/-+/g, '-') || 'section';
function nodeText(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) =>
      typeof child === 'string' || typeof child === 'number'
        ? String(child)
        : isValidElement<{ children?: ReactNode }>(child)
          ? nodeText(child.props.children)
          : '',
    )
    .join('');
}
function outline(body: string): DocsHeading[] {
  const items: DocsHeading[] = [];
  let fenced = false;
  for (const line of body.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const match = !fenced && /^(##|###)\s+(.+)$/.exec(line);
    if (match) {
      const text = plainText(match[2]);
      items.push({ id: headingId(text), text, level: match[1].length });
    }
  }
  return items;
}
function resolveBody(body: string) {
  return body
    .replaceAll('{{SITE_URL}}', new URL(sitePath(), location.origin).href.replace(/\/$/, ''))
    .replaceAll('{{STORYBOOK_URL}}', storybookUrl);
}

function CopyMarkdown({ page }: { page: DocSummary }) {
  const [state, setState] = useState('复制文档');
  async function copy() {
    try {
      const response = await fetch(sitePath(`docs/${page.slug}.md`));
      if (!response.ok) throw new Error('Markdown unavailable');
      await navigator.clipboard.writeText(await response.text());
      setState('已复制');
    } catch {
      setState('复制失败');
    }
  }
  return (
    <Button variant="outline" size="sm" onClick={copy} title="复制本页 Markdown" aria-live="polite">
      {state}
    </Button>
  );
}

function Article({ page, content }: { page: DocSummary; content: DocContent }) {
  const navigate = useNavigate();
  const article = useRef<HTMLElement>(null);
  const body = useMemo(() => resolveBody(content.markdown), [content]);
  const hasPreview = Boolean(page.component);
  const designPage = isDesignSystemPage(page.slug) ? page.slug : undefined;
  const toc = useMemo(() => {
    const sections = outline(body);
    if (content.examples) {
      sections.unshift(
        { id: 'component-examples', text: '用法示例', level: 2 },
        ...content.examples.examples.map(({ name, title }) => ({
          id: exampleAnchor(name),
          text: title,
          level: 3,
        })),
      );
    }
    if (hasPreview) sections.unshift({ id: 'component-preview', text: '交互预览', level: 2 });
    if (content.api) {
      sections.push({ id: 'api', text: 'API', level: 2 });
      if (content.api.components.length > 1) {
        sections.push(
          ...content.api.components.map((member) => ({
            id: apiPartAnchor(member.name),
            text: member.name,
            level: 3,
          })),
        );
      }
    }
    if (hasPreview) {
      const compUsage = (
        tokenUsageRaw as {
          byComponent: Record<
            string,
            { materials: string[]; componentTokens: string[]; semanticTokens: string[] }
          >;
        }
      ).byComponent[page.component!.id];
      if (
        compUsage &&
        (compUsage.materials.length ||
          compUsage.componentTokens.length ||
          compUsage.semanticTokens.length)
      ) {
        sections.push({ id: 'design-tokens', text: '设计变量', level: 2 });
      }
    }
    if (additionalEnabled && hasPreview) {
      sections.push({ id: 'component-comparison', text: '跨库对照', level: 2 });
      sections.push({ id: 'review-notes', text: '评审备注', level: 2 });
    }
    return sections;
  }, [body, content.api, content.examples, hasPreview, page.component]);
  const pageOrder = designPage ? designSystemPages.map(({ slug }) => slug) : order;
  const index = pageOrder.indexOf(page.slug);
  const previous = pages.get(pageOrder[index - 1]);
  const next = pages.get(pageOrder[index + 1]);
  const components = useMemo(
    () => ({
      h2: ({ children }: { children?: ReactNode }) => (
        <h2 id={headingId(nodeText(children))} tabIndex={-1}>
          {children}
        </h2>
      ),
      h3: ({ children }: { children?: ReactNode }) => (
        <h3 id={headingId(nodeText(children))} tabIndex={-1}>
          {children}
        </h3>
      ),
    }),
    [],
  );
  const location = useLocation();
  useEffect(() => {
    scrollToHash(location.hash);
  }, [location.hash, page.slug]);
  return (
    <>
      <article
        ref={article}
        className={`rui-surface-enter docs-article ${page.component ? 'docs-component-article' : ''}`}
        aria-labelledby="docs-title"
      >
        {page.slug !== designSystemSlug && <Breadcrumb className="docs-breadcrumb" aria-label="路径导航">
          <BreadcrumbList className="text-xs">
            {page.component ? (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink
                    render={<SiteLink href={sitePath(directoryHref(page.component.collection))} />}
                  >
                    {page.component.collectionName}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {page.component.category !== page.component.collection && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink
                        render={
                          <SiteLink
                            href={sitePath(
                              directoryHref(page.component.collection, page.component.category),
                            )}
                          />
                        }
                      >
                        {page.component.categoryName}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                  </>
                )}
              </>
            ) : (
              <BreadcrumbItem>
                {designPage ? (
                  <BreadcrumbLink render={<SiteLink href={sitePath('docs/' + designSystemSlug)} />}>
                    {page.section}
                  </BreadcrumbLink>
                ) : <BreadcrumbPage className="text-muted-foreground">{page.section}</BreadcrumbPage>}
              </BreadcrumbItem>
            )}
          </BreadcrumbList>
        </Breadcrumb>}
        <h1 id="docs-title" tabIndex={-1}>
          {page.title}
        </h1>
        <p className="docs-description">{page.description}</p>
        {designPage && (
          <Suspense fallback={<div className="site-preview-loading" aria-busy="true" />}>
            <DesignSystemPreview slug={designPage} />
          </Suspense>
        )}
        {!page.component && !designPage && (
          <div className="docs-actions">
            <CopyMarkdown page={page} />
            <ActionLink href={sitePath(`docs/${page.slug}.md`)} variant="outline" size="sm">
              查看 Markdown
            </ActionLink>
            <ActionLink
              variant="outline"
              size="sm"
              href={`${repository}/blob/main/${page.source}`}
              target="_blank"
              rel="noreferrer"
            >
              查看源码
            </ActionLink>
          </div>
        )}
        {page.component && (
          <div id="component-preview" className="docs-component" tabIndex={-1}>
            <Suspense
              fallback={<div className="site-preview site-preview-loading" aria-busy="true" />}
            >
              <ComponentPreview
                id={page.component.id}
                code={content.demoCode}
                sourceFile={page.component.sourceFile}
              />
            </Suspense>
          </div>
        )}
        {page.component && content.examples && (
          <ComponentExamples component={page.component.id} examples={content.examples} />
        )}
        {page.slug === 'theming' && (
          <Suspense fallback={null}>
            <ThemePlayground />
          </Suspense>
        )}
        {body && (
          <MarkdownContent
            className="docs-prose"
            value={body}
            renderCodeBlock={({ code, language }) => (
              <DocCodeBlock code={code} language={language} />
            )}
            components={components}
            urlTransform={(href) =>
              href.startsWith('/') && !href.startsWith('//') ? sitePath(href) : href
            }
            onLinkClick={(event) => {
              const target = new URL(event.currentTarget.href);
              if (
                target.origin !== locationOrigin() ||
                /\.(md|txt)$/.test(target.pathname) ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                event.button !== 0
              )
                return;
              event.preventDefault();
              const base = import.meta.env.BASE_URL.replace(/\/$/, '');
              navigate(target.pathname.slice(base.length) + target.search + target.hash);
            }}
            externalLinkTarget="_blank"
          />
        )}

        {content.api && <ComponentApi api={content.api} />}
        {page.component && <ComponentTokens componentId={page.component.id} />}
        {additionalEnabled && ComponentReviewAddon && page.component && (
          <Suspense fallback={null}>
            <ComponentReviewAddon
              component={page.component.id}
              title={page.title}
              examples={content.examples}
              api={content.api}
            />
          </Suspense>
        )}

        {page.component && (
          <nav className="docs-resources" aria-label="开发资源">
            <CopyMarkdown page={page} />
            <ActionLink
              variant="outline"
              size="sm"
              href={`${repository}/blob/main/${page.source}`}
              target="_blank"
              rel="noreferrer"
            >
              查看源码
            </ActionLink>
            {page.component.storyId && (
              <ActionLink
                variant="outline"
                size="sm"
                href={storyLink(page.component.storyId)}
                target="_blank"
                rel="noreferrer"
              >
                Storybook
              </ActionLink>
            )}
          </nav>
        )}
        <Separator className="mt-10 mb-6" />
        <nav className="docs-pager" aria-label="上一页与下一页">
          {previous ? (
            <Card className="p-0 shadow-none">
              <SiteLink href={sitePath(`docs/${previous.slug}`)}>
                <span>
                  <ArrowLeft className="size-3" />
                  上一页
                </span>
                {previous.title}
              </SiteLink>
            </Card>
          ) : (
            <span />
          )}
          {next ? (
            <Card className="p-0 shadow-none">
              <SiteLink href={sitePath(`docs/${next.slug}`)} className="is-next">
                <span>
                  下一页
                  <ArrowRight className="size-3" />
                </span>
                {next.title}
              </SiteLink>
            </Card>
          ) : (
            <span />
          )}
        </nav>
      </article>
      {(!designPage || toc.length > 2) && (
        <DocsReadingControls article={article} sections={toc} docked={Boolean(page.component)} />
      )}
    </>
  );
}
const locationOrigin = () => window.location.origin;

function ArticleRoute({ page }: { page: DocSummary }) {
  const { content, failed, retry } = useDocContent(page.slug);
  if (content) return <Article page={page} content={content} />;
  if (failed)
    return (
      <Alert variant="destructive">
        <AlertCircle aria-hidden="true" />
        <AlertDescription className="flex flex-wrap items-center gap-3">
          <span>文档加载失败。</span>
          <Button variant="outline" size="xs" onClick={retry}>
            重试
          </Button>
        </AlertDescription>
      </Alert>
    );
  return (
    <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground" aria-busy="true" aria-label="正在载入文档">
      <Spinner aria-hidden="true" />
      <span>正在载入文档…</span>
    </div>
  );
}

export function Docs() {
  const slug = (useParams()['*'] || 'introduction').replace(/\/+$/, '');
  const page = pages.get(slug);
  const directory = slug === 'components';
  return (
    <SiteFrame
      section={isDesignSystemPage(slug) ? 'design' : directory || page?.component ? 'components' : 'docs'}
      className="docs-frame"
      currentDoc={slug}
      title={`${directory ? '组件' : (page?.title ?? '页面不存在')} · Ring UI`}
      footer={false}
    >
      <div id="docs-layout" className="docs-layout">
        <DocsSidebar current={slug} />
        <main id="site-main" className="docs-main rui-scroll-focus" tabIndex={-1}>
          <div
            className={`docs-content-layout ${
              directory
                ? 'is-directory'
                : page?.component
                  ? 'is-wide is-component xl:grid xl:max-w-[calc(var(--docs-content-width)+var(--docs-sidebar-width)+var(--rui-space-8))] xl:grid-cols-[minmax(0,1fr)_var(--docs-sidebar-width)] xl:gap-x-[var(--rui-space-8)]'
                  : ''
            }`}
          >
            {directory ? (
              <ComponentDirectory />
            ) : page ? (
              <ArticleRoute key={page.slug} page={page} />
            ) : (
              <Empty className="docs-article items-start border border-dashed border-border text-left">
                <EmptyHeader className="items-start text-left">
                  <h1>没有这一页</h1>
                  <EmptyDescription>链接可能已过期。可以从左侧目录继续。</EmptyDescription>
                </EmptyHeader>
                <EmptyContent className="items-start">
                  <ActionLink href={sitePath('docs/introduction')}>打开介绍</ActionLink>
                </EmptyContent>
              </Empty>
            )}
          </div>
          <SiteFooter variant="docs" />
        </main>
      </div>
    </SiteFrame>
  );
}
