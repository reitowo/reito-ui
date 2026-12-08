import { Suspense, useCallback, useEffect, useId, useRef, useState } from 'react';
import { Spinner, useRingTheme } from '@ringkits/ui/basic';
import { PreviewBoundary } from '../PreviewBoundary';
import { curatedExampleDemo } from '../examples/registry';
import { sitePath } from '../routes';
import { PreviewCard } from './PreviewCard';
import { previewPresentation } from './preview-presentation';
import type { DocExample, DocExamples } from './docs-types';
import type { PortableStory } from './portable-example';

export const exampleAnchor = (name: string) => 'example-' + name.toLowerCase();

// Legacy uncurated overlay stories stay inside their own viewport until migrated to curated TSX files.
const isolatedExamples = new Set([
  'alert-dialog', 'button-group', 'cascader', 'command', 'confirm-popover', 'dialog',
  'drawer', 'dropdown-menu', 'overlay-provider', 'popover', 'scroll-top', 'sidebar',
  'toast', 'tooltip',
]);

function Loading() {
  return <div className="site-preview-loading"><Spinner aria-label="正在载入示例" /></div>;
}

function EmbeddedExample({ component, example }: { component: string; example: DocExample }) {
  const [height, setHeight] = useState<number>();
  const [ready, setReady] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const theme = useRingTheme();
  const syncTheme = useCallback(() => {
    if (!theme || !frame.current) return;
    const { scheme: mode, density, colors, scale, surfaceStyle, tokens, defaults } = theme;
    frame.current.contentWindow?.postMessage(
      { type: 'ring-doc-example-theme', theme: { mode, density, colors, scale, surfaceStyle, tokens, defaults } },
      location.origin,
    );
  }, [theme]);

  useEffect(() => {
    function receive(event: MessageEvent<{ type: string; height?: number }>) {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === 'ring-doc-example-ready') syncTheme();
      if (event.data?.type !== 'ring-doc-example-height' || !Number.isFinite(event.data.height)) return;
      setHeight(event.data.height);
      setReady(true);
    }
    window.addEventListener('message', receive);
    syncTheme();
    return () => window.removeEventListener('message', receive);
  }, [syncTheme]);

  const query = new URLSearchParams({ component, example: example.name });
  return (
    <div className="site-preview-embed" aria-busy={!ready}>
      {!ready && <Loading />}
      <iframe
        ref={frame}
        src={sitePath('example.html') + '?' + query}
        title={example.title}
        loading="lazy"
        style={{ height }}
        data-ready={ready ? '' : undefined}
        onLoad={syncTheme}
      />
    </div>
  );
}

function CuratedInlineExample({ component, name }: { component: string; name: string }) {
  const Demo = curatedExampleDemo(component, name);
  if (!Demo) return <p role="alert">示例加载失败。</p>;
  return (
    <PreviewBoundary>
      <Suspense fallback={<Loading />}>
        <Demo />
      </Suspense>
    </PreviewBoundary>
  );
}

function InlineExample({ component, name }: { component: string; name: string }) {
  const scope = useId();
  const [{ Renderer, Story, failed }, setExample] = useState<{
    Renderer?: typeof import('./portable-example').PortableExample;
    Story?: PortableStory;
    failed?: boolean;
  }>({});
  useEffect(() => {
    let cancelled = false;
    import('./portable-example')
      .then(async ({ PortableExample, loadPortableStory }) => ({
        Renderer: PortableExample,
        Story: await loadPortableStory(component, name, scope),
      }))
      .then(
        (example) => { if (!cancelled) setExample(example); },
        (error) => {
          if (!cancelled) {
            console.error(error);
            setExample({ failed: true });
          }
        },
      );
    return () => { cancelled = true; };
  }, [component, name, scope]);

  if (failed) return <p role="alert">示例加载失败。</p>;
  if (!Renderer || !Story) return <Loading />;
  return <PreviewBoundary><Renderer Story={Story} /></PreviewBoundary>;
}

export function ExamplePreview({
  component,
  example,
}: {
  component: string;
  example: DocExample;
}) {
  const embedded = !example.curated && isolatedExamples.has(component);
  return (
    <PreviewCard
      code={example.code}
      sourceFile={example.sourceFile}
      label={example.title}
      stage={{
        role: 'group',
        'aria-label': example.title,
        'data-example-preview': example.name,
        layout: previewPresentation(component).layout,
        embedded,
      }}
    >
      {example.curated ? (
        <CuratedInlineExample component={component} name={example.name} />
      ) : embedded ? (
        <EmbeddedExample component={component} example={example} />
      ) : (
        <InlineExample component={component} name={example.name} />
      )}
    </PreviewCard>
  );
}

export function ComponentExamples({ component, examples }: { component: string; examples: DocExamples }) {
  return (
    <section className="docs-examples" aria-labelledby="component-examples">
      <h2 id="component-examples" tabIndex={-1}>用法示例</h2>
      {examples.examples.map((example) => (
        <div className="docs-example" key={example.name}>
          <div className="docs-example-heading">
            <h3 id={exampleAnchor(example.name)} tabIndex={-1}>{example.title}</h3>
          </div>
          <ExamplePreview component={component} example={example} />
        </div>
      ))}
    </section>
  );
}
