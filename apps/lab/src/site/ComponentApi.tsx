import { Fragment } from 'react';
import { Code2 } from 'lucide-react';
import { Badge, Button, Card } from '@ringkits/ui/basic';
import { DataTable } from '@ringkits/ui/complex';
import type { DocApi, DocApiExport, DocApiProp } from './docs-types';
import { repository } from './SiteFrame';

export const apiPartAnchor = (name: string) =>
  'api-' + name.toLowerCase().replace(/[^a-z0-9_-]+/g, '-');

const primitiveTypes = new Set([
  'string',
  'number',
  'boolean',
  'void',
  'null',
  'undefined',
  'unknown',
  'never',
  'object',
  'bigint',
  'symbol',
]);

function splitTopLevelUnion(type: string): string[] {
  const parts: string[] = [];
  let angle = 0;
  let paren = 0;
  let brace = 0;
  let bracket = 0;
  let quote: "'" | '"' | null = null;
  let start = 0;

  for (let i = 0; i < type.length; i += 1) {
    const ch = type[i];
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (ch === '<') {
      angle += 1;
    } else if (ch === '>') {
      if (type[i - 1] !== '=' && angle > 0) angle -= 1;
    } else if (ch === '(') {
      paren += 1;
    } else if (ch === ')') {
      if (paren > 0) paren -= 1;
    } else if (ch === '{') {
      brace += 1;
    } else if (ch === '}') {
      if (brace > 0) brace -= 1;
    } else if (ch === '[') {
      bracket += 1;
    } else if (ch === ']') {
      if (bracket > 0) bracket -= 1;
    } else if (ch === '|' && angle === 0 && paren === 0 && brace === 0 && bracket === 0) {
      const slice = type.slice(start, i).trim();
      if (slice) parts.push(slice);
      start = i + 1;
    }
  }

  const tail = type.slice(start).trim();
  if (tail) parts.push(tail);
  return parts.length ? parts : [type];
}

function classifyTypeToken(token: string) {
  if (/^['"].*['"]$/.test(token) || /^-?\d+(?:\.\d+)?$/.test(token) || token === 'true' || token === 'false') {
    return 'literal' as const;
  }
  if (primitiveTypes.has(token)) {
    return 'primitive' as const;
  }
  return 'complex' as const;
}

function TypeTokens({ type }: { type: string }) {
  const members = splitTopLevelUnion(type);
  return (
    <span className="docs-api-type-group">
      {members.map((member, index) => {
        const kind = classifyTypeToken(member);
        const canWrap = member.length > 42 && member.includes(' ');
        return (
          <Fragment key={`${index}-${member}`}>
            {index > 0 && <span className="docs-api-type-sep">|</span>}
            <code
              className={`docs-api-token docs-api-token-${kind}${canWrap ? ' docs-api-token-wrap' : ''}`}
            >
              {member}
            </code>
          </Fragment>
        );
      })}
    </span>
  );
}

function DescriptionText({ text }: { text: string }) {
  const segments = text.split(/(`[^`]+`)/g);
  return (
    <>
      {segments.map((segment, index) =>
        segment.startsWith('`') && segment.endsWith('`') && segment.length > 2 ? (
          <code key={index} className="docs-api-inline-code">
            {segment.slice(1, -1)}
          </code>
        ) : (
          <Fragment key={index}>{segment}</Fragment>
        ),
      )}
    </>
  );
}

function SourceLink({ entry }: { entry: DocApiExport }) {
  return (
    <Button
      href={`${repository}/blob/main/${entry.file}#L${entry.line}`}
      target="_blank"
      rel="noreferrer"
      variant="ghost"
      size="xs"
      aria-label={`查看 ${entry.name} 源码`}
      title="查看源码"
    >
      <Code2 aria-hidden="true" />
      <span>源码</span>
    </Button>
  );
}

export function PropTable({ label, rows }: { label: string; rows: DocApiProp[] }) {
  const hasDefaults = rows.some(({ defaultValue }) => Boolean(defaultValue));
  const described = rows.some(({ description }) => Boolean(description));
  return (
    <Card className="docs-api-table overflow-hidden p-0 shadow-none">
      <DataTable mode="basic" aria-label={label} scrollLabel={`横向滚动 · ${label}`}>
        <DataTable.Header>
          <DataTable.Row>
            <DataTable.Head scope="col">{label}</DataTable.Head>
            <DataTable.Head scope="col">类型</DataTable.Head>
            {hasDefaults && <DataTable.Head scope="col">默认值</DataTable.Head>}
            {described && <DataTable.Head scope="col">说明</DataTable.Head>}
          </DataTable.Row>
        </DataTable.Header>
        <DataTable.Body>
          {rows.map((prop) => (
            <DataTable.Row key={prop.name}>
              <th scope="row" className="docs-api-prop-cell text-left font-normal">
                <span className="docs-api-prop-head">
                  <code className="docs-api-prop-name">{prop.name}</code>
                  {prop.required && (
                    <Badge variant="secondary" size="xs">
                      必填
                    </Badge>
                  )}
                  {!prop.required && prop.requiredIn?.length ? (
                    <span className="docs-api-prop-modes">
                      {prop.requiredIn.map((mode) => (
                        <Badge key={mode} variant="outline" size="xs">
                          <code>{mode}</code>
                        </Badge>
                      ))}
                    </span>
                  ) : null}
                </span>
              </th>
              <DataTable.Cell className="docs-api-type-cell">
                <TypeTokens type={prop.type} />
              </DataTable.Cell>
              {hasDefaults && (
                <DataTable.Cell className="docs-api-default-cell">
                  {prop.defaultValue ? (
                    <code className="docs-api-default">{prop.defaultValue}</code>
                  ) : (
                    <span className="docs-api-empty">—</span>
                  )}
                </DataTable.Cell>
              )}
              {described && (
                <DataTable.Cell className="docs-api-desc-cell">
                  {prop.description ? <DescriptionText text={prop.description} /> : null}
                </DataTable.Cell>
              )}
            </DataTable.Row>
          ))}
        </DataTable.Body>
      </DataTable>
    </Card>
  );
}

export function ComponentApi({ api, heading = 'api' }: { api: DocApi; heading?: string | false }) {
  const multiple = api.components.length > 1;
  return (
    <section
      className={heading ? 'docs-api min-w-0' : 'min-w-0'}
      aria-labelledby={heading || undefined}
    >
      {heading && (
        <h2 id={heading} tabIndex={-1}>
          API
        </h2>
      )}
      <div className="grid min-w-0 gap-6">
        {api.components.map((member, index) => {
          const props = member.props.filter((prop) => !prop.slot);
          const slots = member.props.filter((prop) => prop.slot);
          const prefix = index === 0 ? '' : `${member.name} · `;
          return (
            <div key={member.name} className="docs-api-part">
              <div className="docs-api-part-header">
                {multiple ? (
                  <h3 id={apiPartAnchor(member.name)} tabIndex={-1} className="docs-api-part-name">
                    {member.name}
                  </h3>
                ) : (
                  <span className="docs-api-part-name">{member.name}</span>
                )}
                <SourceLink entry={member} />
              </div>
              {props.length > 0 && <PropTable label={`${prefix}属性`} rows={props} />}
              {slots.length > 0 && <PropTable label={`${prefix}插槽`} rows={slots} />}
              {member.props.length === 0 && (
                <p className="text-sm text-muted-foreground">此部件没有独立属性。</p>
              )}
            </div>
          );
        })}
      </div>
      {api.functions.length > 0 && (
        <div className="docs-api-functions mt-6">
          <h3>函数</h3>
          <dl>
            {api.functions.map((entry) => (
              <div key={entry.name}>
                <dt>
                  <code>{entry.name}</code>
                  <SourceLink entry={entry} />
                </dt>
                <dd>
                  <code>{entry.signature}</code>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
