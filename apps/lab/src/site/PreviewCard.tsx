import { Fragment, useState, type ComponentProps, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from '@ringkits/ui/basic';
import { CodeBlock } from '@ringkits/ui/content';
import { PreviewStage } from './PreviewStage';

export function PreviewCard({
  children,
  code,
  sourceFile,
  label,
  tools,
  stage,
  wrapStage,
  ...props
}: ComponentProps<'div'> & {
  code?: string;
  sourceFile?: string;
  label?: string;
  tools?: ReactNode;
  stage: ComponentProps<typeof PreviewStage> & { 'data-example-preview'?: string };
  wrapStage?: (stage: ReactNode, revision: number) => ReactNode;
}) {
  const [revision, setRevision] = useState(0);
  const preview = (
    <PreviewStage {...stage}>
      <Fragment key={revision}>{children}</Fragment>
    </PreviewStage>
  );

  return (
    <div {...props} className="site-preview">
      <Tabs defaultValue="preview">
        <div className="site-preview-bar">
          {code && (
            <TabsList animated aria-label={label ? label + ' 示例内容' : '示例内容'}>
              <TabsTrigger value="preview">预览</TabsTrigger>
              <TabsTrigger value="code">源码</TabsTrigger>
            </TabsList>
          )}
          <div className="site-preview-tools">
            <Button
              aria-label={label ? '重置 ' + label : '重置'}
              title="重置示例"
              variant="ghost"
              size="icon-xs"
              onClick={() => setRevision((value) => value + 1)}
            >
              <RotateCcw aria-hidden="true" />
            </Button>
            {tools}
          </div>
        </div>
        <TabsContent value="preview" keepMounted>
          {wrapStage ? wrapStage(preview, revision) : preview}
        </TabsContent>
        {code && (
          <TabsContent value="code">
            <CodeBlock
              code={code}
              language="tsx"
              lineNumbers
              filename={sourceFile?.split('/').at(-1) ?? 'example.tsx'}
              variant="embedded"
            />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
