import { useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react';
import { BookOpen, ChevronUp } from 'lucide-react';
import { Button, Popover, PopoverContent, PopoverTrigger, ScrollTop } from '@ringkits/ui/basic';

export interface DocsHeading {
  id: string;
  text: string;
  level: number;
}

const floatingControl =
  'rounded-full bg-[var(--rui-elevated)] hover:bg-[var(--rui-hover)] active:not-aria-[haspopup]:bg-[var(--rui-active)] aria-expanded:bg-[var(--rui-hover)] shadow-[var(--rui-floating-elevation)]';

function useReadingViewport(
  article: RefObject<HTMLElement | null>,
  host?: RefObject<HTMLElement | null>,
) {
  const [viewport, setViewport] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (host?.current) {
      setViewport(host.current);
      return;
    }
    const main = article.current?.closest<HTMLElement>('.docs-main');
    if (!main) return;
    const siteViewport = main.closest<HTMLElement>('[data-site-scroll] [data-overlay-viewport]');
    const update = () => {
      setViewport(getComputedStyle(main).overflowY === 'auto' ? main : siteViewport);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [article, host]);

  return viewport;
}

function useCurrentHeading(
  article: RefObject<HTMLElement | null>,
  viewport: HTMLElement | null,
  sections: DocsHeading[],
) {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    if (!article.current || !viewport || sections.length === 0) return;
    let headings: HTMLElement[] = [];
    const refreshHeadings = () => {
      headings = sections.flatMap(({ id }) => {
        const heading = document.getElementById(id);
        return heading && article.current?.contains(heading) ? [heading] : [];
      });
    };
    refreshHeadings();

    let frame = 0;
    const measure = () => {
      frame = 0;
      if (headings.length < sections.length) refreshHeadings();
      if (!headings.length) return;
      const maxScroll = viewport.scrollHeight - viewport.clientHeight;
      if (maxScroll > 0 && viewport.scrollTop >= maxScroll - 1) {
        setCurrent(headings.at(-1)?.id);
        return;
      }

      const margin = Number.parseFloat(getComputedStyle(headings[0]).scrollMarginBlockStart) || 0;
      const boundary = viewport.getBoundingClientRect().top + viewport.clientTop + margin + 1;
      let id: string | undefined;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > boundary) break;
        id = heading.id;
      }
      setCurrent(id);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(article.current);
    observer.observe(viewport);
    const mutations = new MutationObserver(() => {
      refreshHeadings();
      schedule();
    });
    mutations.observe(article.current, { childList: true, subtree: true });
    viewport.addEventListener('scroll', schedule, { passive: true });
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mutations.disconnect();
      viewport.removeEventListener('scroll', schedule);
    };
  }, [article, sections, viewport]);

  return current;
}

export function DocsReadingControls({
  article,
  sections,
  docked = false,
  scrollHost,
}: {
  article: RefObject<HTMLElement | null>;
  sections: DocsHeading[];
  docked?: boolean;
  scrollHost?: RefObject<HTMLElement | null>;
}) {
  const viewport = useReadingViewport(article, scrollHost);
  const heading = useCurrentHeading(article, viewport, sections);
  const current = heading ?? sections[0]?.id;
  const [open, setOpen] = useState(false);
  const focusMoved = useRef(false);
  const currentLink = useRef<HTMLAnchorElement>(null);
  const sectionIndex = sections.findIndex(({ id }) => id === current);
  const currentTitle = sections[sectionIndex]?.text;
  function links() {
    const select = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const heading = document.getElementById(id);
      if (scrollHost) {
        event.preventDefault();
        heading?.scrollIntoView();
      }
      focusMoved.current = Boolean(heading);
      heading?.focus({ preventScroll: true });
      setOpen(false);
    };
    return (
      <ul>
        {sections.map(({ id, text, level }, index) => (
          <li key={`${id}-${index}`}>
            <a
              href={`#${id}`}
              ref={id === current ? currentLink : undefined}
              aria-current={id === current ? 'location' : undefined}
              data-level={level}
              onClick={(event) => select(event, id)}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <>
      {docked && sections.length > 0 && (
        <aside className="docs-page-outline hidden xl:block">
          <p>本页目录</p>
          <nav aria-label="本页目录">{links()}</nav>
        </aside>
      )}
      <div className="docs-reading-controls">
        {sections.length > 0 && (
          <Popover
            open={open}
            onOpenChange={(next) => {
              if (next) focusMoved.current = false;
              setOpen(next);
            }}
          >
            <PopoverTrigger
              render={<Button variant="outline" />}
              data-docked={docked ? '' : undefined}
              className={`docs-outline-trigger ${floatingControl}${docked ? ' xl:hidden' : ''}`}
              aria-label={currentTitle ? `本页目录 · ${currentTitle}` : '本页目录'}
            >
              <BookOpen aria-hidden="true" />
              <span className="docs-outline-title">{currentTitle ?? '本页目录'}</span>
              <span className="docs-outline-count" aria-hidden="true">
                {sectionIndex + 1} / {sections.length}
              </span>
              <ChevronUp aria-hidden="true" className="docs-outline-chevron" />
            </PopoverTrigger>
            <PopoverContent
              side="top"
              variant="list"
              className="docs-outline-popover"
              aria-label="本页章节"
              initialFocus={() => currentLink.current ?? true}
              finalFocus={() => !focusMoved.current}
            >
              <nav aria-label="本页目录">{links()}</nav>
            </PopoverContent>
          </Popover>
        )}
        <ScrollTop
          target={viewport}
          focusTarget={article.current?.querySelector('h1')}
          size="icon"
          className={`docs-return-top ${floatingControl}`}
        >
          <ChevronUp aria-hidden="true" />
        </ScrollTop>
      </div>
    </>
  );
}
