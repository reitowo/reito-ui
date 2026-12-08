import { useEffect, useState, type ReactNode } from 'react';
import { AlertCircle, ArrowUpRight } from 'lucide-react';
import {
  Alert,
  AlertDescription,
  Button,
  Spinner,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@ringkits/ui/basic';
import { sitePath } from '../../routes';
import { additionalEnabled } from './enabled';
import { AffectPreview } from './AffectPreview';
import { libraries, type Library, type ReviewLibrary, type Source } from './model';
import { PropTable } from '../ComponentApi';
import type { DocApiProp } from '../docs-types';

const order: ReviewLibrary[] = ['ring', 'affect', 'base', 'nuxt', 'react', 'vue'];
type AffectPart = { name: string; props: DocApiProp[] };
type AffectSource = { name: string; parts: AffectPart[] };

function AffectApi({ url }: { url: string }) {
  const slug = new URL(url).pathname.split('/').filter(Boolean).at(-1)!;
  const [sources, setSources] = useState<AffectSource[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    async function load() {
      try {
        const response = await fetch(sitePath('__component-review/affect-api/' + slug), {
          signal: abort.signal,
        });
        if (!response.ok) throw new Error(String(response.status));
        const payload: AffectSource[] = await response.json();
        if (!abort.signal.aborted) setSources(payload);
      } catch {
        if (!abort.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => abort.abort();
  }, [slug]);

  if (failed)
    return (
      <Alert variant="warning" role="status">
        <AlertCircle aria-hidden="true" />
        <AlertDescription>本机 API 暂时无法读取。</AlertDescription>
      </Alert>
    );
  if (!sources)
    return (
      <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground" role="status">
        <Spinner aria-hidden="true" />
        <span>正在读取本机 API…</span>
      </div>
    );
  if (!sources.length)
    return (
      <p className="py-2 text-sm text-muted-foreground" role="status">
        本机示例未包含公开的属性声明。
      </p>
    );
  return (
    <div className="grid gap-3">
      {sources.flatMap((source) =>
        source.parts.map((part) => (
          <div key={source.name + ':' + part.name} className="grid gap-2">
            <h4 className="font-medium">
              <code>{part.name}</code> · {source.name}
            </h4>
            <PropTable label="属性和插槽" rows={part.props} />
          </div>
        )),
      )}
    </div>
  );
}

export function officialApiUrl(library: Library, source: Source) {
  const url = new URL(source.url);
  url.hash = library === 'base' ? '#api-reference' : '#api';
  return url.href;
}

function OfficialPreview({ url, title }: { url: string; title: string }) {
  const [loadedUrl, setLoadedUrl] = useState<string>();
  const ready = loadedUrl === url;
  return (
    <div className="relative overflow-hidden rounded-surface border border-border bg-card">
      {!ready && (
        <div className="absolute inset-0 grid place-items-center" role="status">
          <Spinner aria-label="正在载入官方文档" />
        </div>
      )}
      <iframe
        key={url}
        title={title}
        src={url}
        loading="lazy"
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        className="block h-96 w-full md:h-[min(65dvh,var(--rui-container-2xl))]"
        style={{ visibility: ready ? 'visible' : 'hidden' }}
        onLoad={() => setLoadedUrl(url)}
      />
    </div>
  );
}

function ExternalPanel({
  library,
  source,
  name,
}: {
  library: Library;
  source: Source;
  name: string;
}) {
  const [view, setView] = useState<string>('example');
  const title = libraries[library];
  const local = library === 'affect' && additionalEnabled;
  const apiUrl = officialApiUrl(library, source);
  return (
    <Tabs value={view} onValueChange={setView} className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList aria-label={`${title} 对照内容`}>
          <TabsTrigger value="example">示例</TabsTrigger>
          <TabsTrigger value="api">API</TabsTrigger>
        </TabsList>
        <Button
          href={view === 'api' && !local ? apiUrl : source.url}
          aria-label={`打开 ${title} 官方文档`}
          variant="ghost"
          size="xs"
          target="_blank"
          rel="noreferrer"
        >
          {source.label} <ArrowUpRight />
        </Button>
      </div>
      <TabsContent value="example" keepMounted={local}>
        {local ? (
          <AffectPreview url={source.url} label={name} />
        ) : (
          <OfficialPreview url={source.url} title={title + ' 官方页面'} />
        )}
      </TabsContent>
      <TabsContent value="api">
        {view === 'api' &&
          (local ? (
            <AffectApi key={source.url} url={source.url} />
          ) : (
            <OfficialPreview url={apiUrl} title={title + ' 官方 API'} />
          ))}
      </TabsContent>
    </Tabs>
  );
}

export function LibraryComparison({
  name,
  sources,
  ring,
  value,
  onChange,
}: {
  name: string;
  sources: Partial<Record<Library, Source>>;
  ring: ReactNode;
  value: ReviewLibrary;
  onChange: (library: ReviewLibrary) => void;
}) {
  const [visited, setVisited] = useState(() => new Set<ReviewLibrary>([value]));
  return (
    <Tabs
      value={value}
      onValueChange={(nextValue) => {
        const library = nextValue as ReviewLibrary;
        setVisited((previous) =>
          previous.has(library) ? previous : new Set([...previous, library]),
        );
        onChange(library);
      }}
    >
      <TabsList variant="line" aria-label="对照组件库" className="max-w-full overflow-x-auto">
        {order.map((id) => (
          <TabsTrigger key={id} value={id} className="shrink-0">
            {id === 'ring' ? 'Ring UI' : libraries[id]}
          </TabsTrigger>
        ))}
      </TabsList>
      {order.map((id) => {
        const source = id === 'ring' ? undefined : sources[id];
        const preservePreview = id === 'ring' || (id === 'affect' && additionalEnabled);
        return (
          <TabsContent
            value={id}
            key={id}
            keepMounted={preservePreview}
            className="min-w-0"
            data-comparison-library={id}
          >
            {(value === id || (preservePreview && visited.has(id))) &&
              (id === 'ring' ? (
                ring
              ) : source ? (
                <ExternalPanel library={id} source={source} name={name} />
              ) : (
                <p className="py-4 text-sm text-muted-foreground">
                  暂无 {libraries[id]} 对照条目。
                </p>
              ))}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
