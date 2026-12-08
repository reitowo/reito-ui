import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  SelectInput,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@ringkits/ui/basic';
import rawCatalog from './catalog.json';
import { libraries, type ItemState, type ReviewItem, type ReviewLibrary } from './model';
import { LibraryComparison } from './LibraryComparison';
import { ReviewNotes } from './ReviewNotes';
import { useSharedReview } from './use-review';
import { ExamplePreview } from '../ComponentExamples';
import { ComponentApi } from '../ComponentApi';
import type { DocApi, DocExamples } from '../docs-types';

const catalog: ReviewItem[] = rawCatalog;
const byId = new Map(catalog.map((item) => [item.id, item]));
const defaultState: ItemState = { decision: '待讨论', notes: [] };

const primaryUsageLabels: Record<string, string> = {
  button: '文字按钮',
  field: '字段与校验',
  avatar: '单个头像',
  toast: '即时通知',
  'toggle-group': '切换按钮',
  combobox: '本地单选',
  tree: '勾选树',
  'virtual-scroller': '可变行高列表',
  'data-table': '数据表格',
  'date-picker': '全部日期模式',
};

const datePickerExamples: Readonly<Record<string, string>> = {
  calendar: 'CalendarMultiple',
  'input-date': 'DateLocalizedOrder',
  'input-time': 'TimeWithSeconds',
  'date-time-picker': 'DateTimeLocalDateTime',
  'date-range-picker': 'RangeInteractive',
  'date-time-range-picker': 'DateTimeRangeTimeZoneMetadata',
};

function pickMatchingExample(examples: DocExamples, targetId: string) {
  const list = examples.examples;
  if (!list.length) return undefined;
  const normalized = targetId.replace(/-/g, '').toLowerCase();
  return (
    list.find(({ name }) => name === datePickerExamples[targetId]) ??
    list.find(({ name }) => name.toLowerCase().includes(normalized)) ??
    list.find(({ name }) => name === 'Default') ??
    list[0]
  );
}

export default function ComponentReviewAddon({
  component,
  title,
  examples,
  api,
}: {
  component: string;
  title: string;
  examples?: DocExamples;
  api?: DocApi;
}) {
  const entry = byId.get(component);
  const { state, ready, error, save, refresh } = useSharedReview();
  const [library, setLibrary] = useState<ReviewLibrary>(() => {
    try {
      const previous = sessionStorage.getItem('ring-ui.review.library');
      if (previous === 'ring' || (previous && Object.hasOwn(libraries, previous)))
        return previous as ReviewLibrary;
    } catch {
      /* In-memory library selection remains available. */
    }
    return 'ring';
  });
  const [usage, setUsage] = useState<Record<string, string>>(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem('ring-ui.review.usage') ?? '{}');
      if (stored && typeof stored === 'object' && !Array.isArray(stored)) return stored;
    } catch {
      /* In-memory selection remains available. */
    }
    return {};
  });

  if (!entry) return null;

  const variantId = usage[component];
  const activeItem = entry.variants?.find((variant) => variant.id === variantId) ?? entry;
  const ringExample = examples ? pickMatchingExample(examples, activeItem.id) : undefined;

  function changeLibrary(value: ReviewLibrary) {
    setLibrary(value);
    try {
      sessionStorage.setItem('ring-ui.review.library', value);
    } catch {
      /* Selection remains available in memory. */
    }
  }

  function selectUsage(value: string) {
    const next = { ...usage, [component]: value };
    setUsage(next);
    try {
      sessionStorage.setItem('ring-ui.review.usage', JSON.stringify(next));
    } catch {
      /* Selection remains available in memory. */
    }
  }

  return (
    <>
      <section className="docs-api" aria-labelledby="component-comparison">
        <div className="docs-section-heading">
          <h2 id="component-comparison" tabIndex={-1}>
            跨库对照
          </h2>
          {entry.variants && entry.variants.length > 0 && (
            <SelectInput
              aria-label="组件用法"
              value={activeItem.id}
              onValueChange={selectUsage}
              options={[entry, ...entry.variants].map((variant) => ({
                value: variant.id,
                label:
                  variant === entry
                    ? (primaryUsageLabels[entry.id] ?? entry.name)
                    : variant.name,
              }))}
            />
          )}
        </div>
        {entry.variants && entry.variants.length > 0 && (
          <p className="mb-3 text-sm text-muted-foreground">{activeItem.purpose}</p>
        )}
        <Card>
          <CardContent>
            <LibraryComparison
              key={activeItem.id}
              name={title}
              sources={activeItem.sources}
              value={library}
              onChange={changeLibrary}
              ring={
                ringExample || api ? (
                  <Tabs defaultValue="example" className="grid gap-3 pt-2">
                    <TabsList aria-label="Ring UI 对照内容">
                      {ringExample && <TabsTrigger value="example">示例</TabsTrigger>}
                      {api && <TabsTrigger value="api">API</TabsTrigger>}
                    </TabsList>
                    {ringExample && (
                      <TabsContent value="example" keepMounted>
                        <ExamplePreview component={component} example={ringExample} />
                      </TabsContent>
                    )}
                    {api && (
                      <TabsContent value="api">
                        <ComponentApi api={api} heading={false} />
                      </TabsContent>
                    )}
                  </Tabs>
                ) : (
                  <p className="py-4 text-sm text-muted-foreground">
                    {activeItem.ring} · 示例与 API 见上方正文。
                  </p>
                )
              }
            />
          </CardContent>
        </Card>
      </section>

      <section id="review-notes" className="docs-api grid gap-3 scroll-mt-6" aria-label="评审与备注" tabIndex={-1}>
        {error && (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
              <span>{error}</span>
              <Button size="xs" variant="outline" onClick={() => void refresh()}>
                重新连接
              </Button>
            </AlertDescription>
          </Alert>
        )}
        <ReviewNotes
          key={'note-' + activeItem.id}
          id={activeItem.id}
          variants={entry.variants}
          item={state[component] ?? defaultState}
          ready={ready}
          library={library}
          save={save}
        />
      </section>
    </>
  );
}
