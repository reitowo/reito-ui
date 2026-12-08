import { Suspense, useState } from 'react';
import { Monitor, Ruler, Smartphone } from 'lucide-react';
import { Button, ButtonGroup, Spinner } from '@ringkits/ui/basic';
import manifest from '../catalog-manifest.json';
import { curatedPrimaryDemo } from '../examples/registry';
import { componentDemo } from './demo-loader';
import { PreviewBoundary } from '../PreviewBoundary';
import { previewPresentation } from './preview-presentation';
import { PreviewInspector } from './PreviewInspector';
import { PreviewCard } from './PreviewCard';

export default function ComponentPreview({
  id,
  code,
  sourceFile,
}: {
  id: string;
  code?: string;
  sourceFile?: string;
}) {
  const [narrow, setNarrow] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const entry = manifest.entries.find((item) => item.id === id);
  const Demo = curatedPrimaryDemo(id) ?? componentDemo(id);
  if (!entry || !Demo) return <p role="alert">未找到组件示例。</p>;
  const { layout } = previewPresentation(id);

  return (
    <PreviewCard
      data-testid="site-component-preview"
      data-preview={`${entry.layer}/${entry.id}`}
      code={code}
      sourceFile={sourceFile}
      stage={{ layout, width: narrow ? 'narrow' : 'auto' }}
      wrapStage={(stage, revision) => (
        <PreviewInspector key={revision} active={inspecting}>
          {stage}
        </PreviewInspector>
      )}
      tools={
        <>
          <Button
            variant={inspecting ? 'secondary' : 'ghost'}
            size="icon-xs"
            title="查看设计尺寸"
            aria-label="尺寸"
            aria-pressed={inspecting}
            onClick={() => setInspecting((value) => !value)}
          >
            <Ruler aria-hidden="true" />
          </Button>
          {layout === 'wide' && (
            <ButtonGroup aria-label="预览宽度" className="site-preview-width">
              <Button
                variant="outline"
                size="icon-xs"
                aria-label="自适应宽度"
                title="自适应宽度"
                aria-pressed={!narrow}
                onClick={() => setNarrow(false)}
              >
                <Monitor aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="icon-xs"
                aria-label="窄屏预览"
                title="窄屏预览"
                aria-pressed={narrow}
                onClick={() => setNarrow(true)}
              >
                <Smartphone aria-hidden="true" />
              </Button>
            </ButtonGroup>
          )}
        </>
      }
    >
      <PreviewBoundary>
        <Suspense
          fallback={
            <div className="site-preview-loading">
              <Spinner aria-label="正在载入组件" />
            </div>
          }
        >
          <Demo />
        </Suspense>
      </PreviewBoundary>
    </PreviewCard>
  );
}
