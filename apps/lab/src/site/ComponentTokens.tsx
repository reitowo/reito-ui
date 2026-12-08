import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { tokenCatalog } from '@ringkits/tokens/catalog';
import { Badge, Button, Card } from '@ringkits/ui/basic';
import { DataTable } from '@ringkits/ui/complex';
import tokenUsageRaw from './token-usage.generated.json';

type ComponentUsage = {
  materials: string[];
  componentTokens: string[];
  semanticTokens: string[];
};

const tokenUsage = tokenUsageRaw as {
  byComponent: Record<string, ComponentUsage>;
};

const tokenMetaByVariable = new Map(
  tokenCatalog
    .filter((item) => item.cssVariable)
    .map((item) => [item.cssVariable!, item] as const),
);

const materialLabels: Record<string, string> = {
  panel: '承载面 (panel)',
  floating: '浮层 (floating)',
  field: '输入 / 列表槽 (field)',
  control: '控件面 (control)',
  item: '选中 / 高亮行 (item)',
};

function CopyTokenButton({ token }: { token: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={copied ? `${token} 已复制` : `复制 ${token}`}
      onClick={() => {
        navigator.clipboard?.writeText(token).catch(() => {});
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
    </Button>
  );
}

function readTokenValues(names: readonly string[]): Record<string, string> {
  if (typeof document === 'undefined') return {};
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim()]));
}

export function ComponentTokens({ componentId }: { componentId: string }) {
  const usage = tokenUsage.byComponent[componentId];
  const allTokens = usage ? [...usage.componentTokens, ...usage.semanticTokens] : [];
  const [values, setValues] = useState<Record<string, string>>(() => readTokenValues(allTokens));
  const [showAllSemantic, setShowAllSemantic] = useState(false);

  useEffect(() => {
    setValues(readTokenValues(allTokens));
    setShowAllSemantic(false);
    const observer = new MutationObserver(() => setValues(readTokenValues(allTokens)));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'data-theme', 'data-density', 'data-surface-style'],
    });
    return () => observer.disconnect();
  }, [componentId]);

  if (!usage || (!usage.materials.length && !allTokens.length)) return null;

  const semanticList = showAllSemantic
    ? usage.semanticTokens
    : usage.semanticTokens.slice(0, 10);

  const renderTable = (label: string, tokens: readonly string[]) => (
    <Card className="docs-api-table overflow-hidden p-0 shadow-none">
      <DataTable mode="basic" aria-label={label} scrollLabel={`横向滚动 · ${label}`}>
        <DataTable.Header>
          <DataTable.Row>
            <DataTable.Head scope="col">CSS 变量</DataTable.Head>
            <DataTable.Head scope="col">当前值</DataTable.Head>
            <DataTable.Head scope="col" className="text-right">
              操作
            </DataTable.Head>
          </DataTable.Row>
        </DataTable.Header>
        <DataTable.Body>
          {tokens.map((token) => {
            const live = values[token] || tokenMetaByVariable.get(token)?.resolvedValue || '';
            const meta = tokenMetaByVariable.get(token);
            const isColor = meta?.type === 'color' && live;
            return (
              <DataTable.Row key={token}>
                <th scope="row" className="docs-api-prop-cell text-left font-normal">
                  <code className="docs-api-prop-name">{token}</code>
                </th>
                <DataTable.Cell>
                  <div className="flex items-center gap-2">
                    {isColor && (
                      <span
                        aria-hidden="true"
                        className="size-4 shrink-0 rounded-sm ring-1 ring-foreground/20"
                        style={{ backgroundColor: live }}
                      />
                    )}
                    <code className="docs-api-token docs-api-token-primitive truncate" title={live}>
                      {live || '—'}
                    </code>
                  </div>
                </DataTable.Cell>
                <DataTable.Cell className="text-right">
                  <CopyTokenButton token={token} />
                </DataTable.Cell>
              </DataTable.Row>
            );
          })}
        </DataTable.Body>
      </DataTable>
    </Card>
  );

  return (
    <section id="design-tokens" className="docs-tokens" tabIndex={-1}>
      <div className="docs-section-heading">
        <h2>设计变量</h2>
      </div>
      <div className="grid gap-6">
        {usage.materials.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">材质槽位</span>
            {usage.materials.map((slot) => (
              <Badge key={slot} variant="outline">
                {materialLabels[slot] ?? slot}
              </Badge>
            ))}
          </div>
        )}
        {usage.componentTokens.length > 0 && (
          <div className="docs-api-part">
            <div className="docs-api-part-header">
              <span className="docs-api-part-name">组件专属变量</span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {usage.componentTokens.length} 项
              </span>
            </div>
            {renderTable('组件专属变量', usage.componentTokens)}
          </div>
        )}
        {usage.semanticTokens.length > 0 && (
          <div className="docs-api-part">
            <div className="docs-api-part-header">
              <span className="docs-api-part-name">复用的语义变量</span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {usage.semanticTokens.length} 项
              </span>
            </div>
            {renderTable('复用的语义变量', semanticList)}
            {usage.semanticTokens.length > 10 && (
              <div>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setShowAllSemantic((value) => !value)}
                >
                  {showAllSemantic ? '收起部分变量' : `展开全部 (${usage.semanticTokens.length})`}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
