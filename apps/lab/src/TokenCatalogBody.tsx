import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { useEffect, useId, useMemo, useState } from 'react';
import { Check, Copy, Download, Search } from 'lucide-react';
import { tokenCatalog, type TokenDefinition } from '@ringkits/tokens/catalog';
import tokenUsageRaw from './site/token-usage.generated.json';
import { SiteLink } from './site/SiteLink';
import { sitePath } from './routes';

const tokenUsage = tokenUsageRaw as {
  byComponent: Record<
    string,
    { materials: string[]; componentTokens: string[]; semanticTokens: string[] }
  >;
  byToken: Record<string, Array<{ id: string; name: string }>>;
};
import {
  Button,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Input,
  Label,
  SelectInput,
} from '@ringkits/ui/basic';

const groups = [
  { value: 'themes', label: '语义颜色', tier: 'semantic' },
  { value: 'density', label: '密度与尺寸', tier: 'semantic' },
  { value: 'surfaceStyles', label: '表面与立体', tier: 'semantic' },
  { value: 'components', label: '组件变量', tier: 'component' },
  { value: 'foundation', label: '基础尺度', tier: 'primitive' },
  { value: 'palette', label: '基础色板', tier: 'primitive' },
  { value: 'colorScales', label: '彩色色阶', tier: 'primitive' },
  { value: 'colorThemes', label: '配色预设', tier: 'preset' },
] as const;

const navSections = [
  { label: '主题语义', values: ['themes', 'density', 'surfaceStyles'] },
  { label: '组件层', values: ['components'] },
  { label: '底层参考', values: ['foundation', 'palette', 'colorScales', 'colorThemes'] },
] as const;
const types: Record<string, string> = {
  color: '颜色',
  dimension: '尺寸',
  duration: '时长',
  fontFamily: '字体',
  fontWeight: '字重',
  number: '数值',
  shadow: '阴影',
  cubicBezier: '动效曲线',
};
const collator = new Intl.Collator('en', { numeric: true });
const semanticOrder = [
  'bg',
  'surface',
  'elevated',
  'composer-bg',
  'text',
  'text-secondary',
  'text-muted',
  'border',
  'border-strong',
  'hover',
  'active',
  'primary',
  'on-primary',
  'primary-hover',
  'action-accent',
  'on-action-accent',
  'action-accent-hover',
  'accent',
  'accent-soft',
  'focus',
  'success',
  'success-soft',
  'warning',
  'warning-soft',
  'danger',
  'danger-soft',
  'info',
  'overlay',
];
const definitions = [...tokenCatalog].sort((a, b) => {
  const groupOrder =
    groups.findIndex((group) => group.value === a.group) -
    groups.findIndex((group) => group.value === b.group);
  if (groupOrder) return groupOrder;
  if (a.group === 'themes') {
    const themeOrder = collator.compare(a.theme ?? '', b.theme ?? '');
    if (themeOrder) return themeOrder;
    const index = (token: TokenDefinition) => {
      const found = semanticOrder.indexOf(token.path.split('.').at(-1)!);
      return found < 0 ? semanticOrder.length : found;
    };
    return index(a) - index(b) || collator.compare(a.path, b.path);
  }
  return collator.compare(a.path, b.path);
});
const variables = [
  ...new Set(definitions.flatMap((token) => (token.cssVariable ? [token.cssVariable] : []))),
];
const componentDefinitions = definitions.filter((token) => token.group === 'components');
const componentGroups = new Set(componentDefinitions.map((token) => token.path.split('.')[1])).size;

function resolveDensityAnchor(raw: string | undefined): string {
  if (!raw || raw === 'compact' || raw === 'comfortable' || raw === 'dense') {
    return raw || 'compact';
  }
  const num = Number(raw);
  if (!Number.isFinite(num)) return 'compact';
  if (num <= 0.25) return 'dense';
  if (num >= 0.75) return 'comfortable';
  return 'compact';
}

function readCurrentValues() {
  const root = document.documentElement;
  const style = getComputedStyle(root);
  return {
    theme: root.dataset.theme,
    density: root.dataset.density,
    densityAnchor: resolveDensityAnchor(root.dataset.density),
    surfaceStyle: root.dataset.surfaceStyle || 'card',
    rootSize: Number.parseFloat(style.fontSize),
    values: Object.fromEntries(
      variables.map((variable) => [variable, style.getPropertyValue(variable).trim()]),
    ),
  };
}

function dimension(value: string, rootSize: number) {
  const rem = value.match(/^(-?(?:\d+(?:\.\d*)?|\.\d+))rem$/);
  return rem ? `${value} · ${Number((Number(rem[1]) * rootSize).toFixed(3))}px` : value;
}

function scope(token: TokenDefinition) {
  return [
    groups.find((group) => group.value === token.group)?.label ?? token.group,
    token.theme === 'light' ? '浅色' : token.theme === 'dark' ? '深色' : '',
    token.density === 'comfortable'
      ? '舒适'
      : token.density === 'dense'
        ? '高密'
        : token.density === 'compact'
          ? '紧凑'
          : '',
  ]
    .filter(Boolean)
    .join(' / ');
}

const names: Record<string, string> = {
  bg: '画布',
  surface: '面板',
  elevated: '浮层',
  text: '正文',
  'text-secondary': '次级文字',
  'text-muted': '辅助文字',
  border: '边界',
  'border-strong': '强调边界',
  hover: '悬停',
  active: '按下',
  primary: '主操作',
  'on-primary': '主操作文字',
  accent: '强调表面',
  focus: '键盘焦点',
  success: '成功',
  warning: '警告',
  danger: '错误',
  info: '信息',
  'font-interface': '界面字号',
  'font-reading': '正文字号',
  'font-caption': '辅助字号',
  'font-sans': '界面字体',
  'font-mono': '等宽字体',
  'control-height': '控件高度',
  'control-height-xs': 'XS 控件高度',
  'control-height-sm': '小控件高度',
  'control-height-lg': '大控件高度',
  'content-padding': '内容内距',
  'content-gap': '内容间距',
  height: '高度',
  radius: '圆角',
  'padding-x': '左右内距',
  'padding-y': '上下内距',
  'font-size': '字号',
  'text-gap': '文字间距',
  'action-accent': '强调操作',
  'on-action-accent': '强调操作文字',
  'action-accent-hover': '强调操作悬停',
  'primary-hover': '主操作悬停',
  'accent-soft': '强调底色',
  'composer-bg': '输入区背景',
  'control-thumb': '控件滑块',
  'success-soft': '成功底色',
  'warning-soft': '警告底色',
  'danger-soft': '错误底色',
  overlay: '遮罩',
  'syntax-comment': '代码注释',
  'syntax-function': '代码函数',
  'syntax-keyword': '代码关键字',
  'syntax-number': '代码数字',
  'syntax-operator': '代码运算符',
  'syntax-property': '代码属性',
  'syntax-punctuation': '代码标点',
  'syntax-string': '代码字符串',
  'syntax-type': '代码类型',
};
function name(token: TokenDefinition) {
  const parts = token.path.split('.');
  const key = parts.at(-1)!;
  const label = names[key] ?? key;
  if (token.group === 'colorScales') return `${parts[1]} ${key}`;
  if (token.group === 'colorThemes') return `${parts[2]} / ${label}`;
  if (token.group === 'components') return `${parts[1]} / ${label}`;
  return label;
}

function shortName(token: TokenDefinition) {
  return token.cssVariable?.replace('--rui-', '') ?? token.path.split('.').slice(1).join(' / ');
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={copied ? `${label}已复制` : `复制${label}`}
      className="shrink-0 text-muted-foreground hover:text-foreground"
      onClick={() => {
        navigator.clipboard?.writeText(value).catch(() => {});
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
    </Button>
  );
}

function TokenVisualPreview({
  token,
  resolved,
  rootSize,
}: {
  token: TokenDefinition;
  resolved: string;
  rootSize: number;
}) {
  if (token.type === 'color') {
    return (
      <div className="mb-4 rounded-md border border-border bg-background/60 p-2.5">
        <div
          aria-hidden="true"
          className="h-12 w-full rounded-sm ring-1 ring-foreground/20"
          style={{ backgroundColor: resolved }}
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <code className="min-w-0 truncate font-mono text-xs text-foreground">{resolved}</code>
          <CopyButton value={resolved} label="颜色值" />
        </div>
      </div>
    );
  }
  if (token.type === 'fontFamily') {
    return (
      <div className="mb-4 rounded-md border border-border bg-background/60 p-3">
        <div className="text-base text-foreground" style={{ fontFamily: resolved }}>
          Aa Bb 0123 设计排版
        </div>
      </div>
    );
  }
  if (token.type === 'fontWeight') {
    return (
      <div className="mb-4 rounded-md border border-border bg-background/60 p-3">
        <div className="text-sm text-foreground" style={{ fontWeight: Number(resolved) || resolved }}>
          Aa Bb 0123 字重示例 ({resolved})
        </div>
      </div>
    );
  }
  if (token.type === 'shadow') {
    return (
      <div className="mb-4 rounded-md border border-border bg-background/60 p-4">
        <div
          aria-hidden="true"
          className="flex h-10 items-center justify-center rounded-sm border border-border bg-card text-xs text-muted-foreground"
          style={{ boxShadow: resolved }}
        >
          阴影层级预览
        </div>
      </div>
    );
  }
  if (token.type === 'dimension') {
    const formatted = dimension(resolved, rootSize);
    const pxMatch = formatted.match(/(-?\d+(?:\.\d+)?)px/);
    const px = pxMatch ? Math.max(2, Math.min(100, Math.abs(Number(pxMatch[1])) * 1.5)) : null;
    if (px !== null) {
      return (
        <div className="mb-4 rounded-md border border-border bg-background/60 p-3">
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.min(100, Math.max(4, px))}%` }}
            />
          </div>
          <div className="mt-2 font-mono text-xs text-muted-foreground tabular-nums">
            {formatted}
          </div>
        </div>
      );
    }
  }
  return null;
}

export function TokenCatalogBody({
  onExport,
  onClose,
}: {
  onExport: () => void;
  onClose?: () => void;
}) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('themes');
  const [componentFilter, setComponentFilter] = useState('all');
  const [showAllUsers, setShowAllUsers] = useState(false);
  const [allModes, setAllModes] = useState(false);
  const [selectedPath, setSelectedPath] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [current, setCurrent] = useState(readCurrentValues);
  const modesId = useId();
  useEffect(() => {
    const observer = new MutationObserver(() => setCurrent(readCurrentValues()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'data-theme', 'data-density', 'data-surface-style'],
    });
    return () => observer.disconnect();
  }, []);
  const available = useMemo(
    () =>
      definitions.filter(
        (token) =>
          allModes ||
          ((!token.theme || token.theme === current.theme) &&
            (!token.density || token.density === current.densityAnchor) &&
            (!token.surfaceStyle || token.surfaceStyle === current.surfaceStyle)),
      ),
    [allModes, current.theme, current.densityAnchor, current.surfaceStyle],
  );
  const componentNamespaces = useMemo(() => {
    const counts = new Map<string, number>();
    for (const token of available) {
      if (token.group !== 'components') continue;
      const comp = token.component ?? token.path.split('.')[1];
      counts.set(comp, (counts.get(comp) ?? 0) + 1);
    }
    return [...counts.entries()].sort(([a], [b]) => collator.compare(a, b));
  }, [available]);
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return available.filter((token) => {
      if (group !== 'all' && token.group !== group) return false;
      if (group === 'components' && componentFilter !== 'all') {
        const comp = token.component ?? token.path.split('.')[1];
        if (comp !== componentFilter) return false;
      }
      if (!search) return true;
      const usedBy = token.cssVariable ? (tokenUsage.byToken[token.cssVariable] ?? []) : [];
      const usedByText = usedBy.map((u) => `${u.id} ${u.name}`).join(' ');
      return `${name(token)} ${token.path} ${token.cssVariable ?? ''} ${token.description} ${token.type} ${types[token.type] ?? ''} ${JSON.stringify(token.sourceValue)} ${token.cssValue} ${usedByText}`
        .toLowerCase()
        .includes(search);
    });
  }, [query, group, componentFilter, available]);
  const selected = filtered.find((token) => token.path === selectedPath) ?? filtered[0];
  const categories = [{ value: 'all', label: '全部变量' }, ...groups].map((category) => ({
    ...category,
    count:
      category.value === 'all'
        ? available.length
        : available.filter((token) => token.group === category.value).length,
  }));
  const categoryMap = new Map(categories.map((c) => [c.value, c]));
  function isCurrent(token: TokenDefinition) {
    return (
      (!token.theme || token.theme === current.theme) &&
      (!token.density || token.density === current.densityAnchor) &&
      (!token.surfaceStyle || token.surfaceStyle === current.surfaceStyle)
    );
  }
  function value(token: TokenDefinition) {
    return token.cssVariable && isCurrent(token)
      ? current.values[token.cssVariable] || token.resolvedValue
      : token.resolvedValue;
  }
  function changeGroup(value: string) {
    setGroup(value);
    setComponentFilter('all');
    setSelectedPath('');
    setShowAllUsers(false);
  }
  const resolvedSelected = selected ? value(selected) : '';
  const usedBySelected = selected?.cssVariable ? (tokenUsage.byToken[selected.cssVariable] ?? []) : [];
  const visibleUsers = showAllUsers ? usedBySelected : usedBySelected.slice(0, 12);
  const sourceText = selected
    ? typeof selected.sourceValue === 'string'
      ? selected.sourceValue
      : JSON.stringify(selected.sourceValue, null, 2)
    : '';
  const details = selected ? (
    <>
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-foreground">{name(selected)}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {types[selected.type] ?? selected.type} · {scope(selected)}
        </p>
      </div>
      <TokenVisualPreview token={selected} resolved={resolvedSelected} rootSize={current.rootSize} />
      <dl className="divide-y divide-border rounded-md border border-border bg-background/40 text-xs">
        <div className="px-3 py-2">
          <dt className="mb-1 text-muted-foreground">
            {selected.cssVariable && isCurrent(selected) ? '当前 CSS 值' : '定义预览'}
          </dt>
          <dd className="flex items-center justify-between gap-2">
            <code className="min-w-0 font-mono break-all text-foreground">
              {dimension(resolvedSelected, current.rootSize)}
            </code>
            <CopyButton value={resolvedSelected} label="当前值" />
          </dd>
        </div>
        {selected.cssVariable && (
          <div className="px-3 py-2">
            <dt className="mb-1 text-muted-foreground">CSS 变量</dt>
            <dd className="flex items-center justify-between gap-2">
              <code className="min-w-0 font-mono break-all text-foreground">
                {selected.cssVariable}
              </code>
              <CopyButton value={selected.cssVariable} label="CSS 变量" />
            </dd>
          </div>
        )}
        {selected.cssValue !== selected.resolvedValue && (
          <div className="px-3 py-2">
            <dt className="mb-1 text-muted-foreground">CSS 引用</dt>
            <dd>
              <code className="font-mono break-all text-muted-foreground">{selected.cssValue}</code>
            </dd>
          </div>
        )}
        <div className="px-3 py-2">
          <dt className="mb-1 text-muted-foreground">源路径</dt>
          <dd>
            <code className="font-mono break-all text-muted-foreground">{selected.path}</code>
          </dd>
        </div>
        <div className="px-3 py-2">
          <dt className="mb-1 text-muted-foreground">源定义</dt>
          <dd>
            <code className="block font-mono whitespace-pre-wrap break-all text-muted-foreground">
              {sourceText}
            </code>
          </dd>
        </div>
      </dl>
      {selected.cssVariable && (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>使用该变量的组件</span>
            <span className="font-mono tabular-nums">{usedBySelected.length}</span>
          </div>
          {usedBySelected.length ? (
            <div className="flex flex-wrap gap-1.5">
              {visibleUsers.map((comp) => (
                <SiteLink
                  key={comp.id}
                  href={sitePath(`docs/components/${comp.id}`)}
                  onClick={onClose}
                  className="inline-flex items-center rounded-sm border border-border bg-background/60 px-2 py-0.5 text-xs text-foreground hover:bg-accent"
                >
                  {comp.name}
                </SiteLink>
              ))}
              {usedBySelected.length > 12 && !showAllUsers && (
                <Button variant="ghost" size="xs" onClick={() => setShowAllUsers(true)}>
                  +{usedBySelected.length - 12} 个
                </Button>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">暂无直接关联组件。</p>
          )}
        </div>
      )}
      {!selected.cssVariable && (
        <p className="mt-3 text-xs text-muted-foreground">
          这是一条配色方案定义，选择该配色时应用到共享角色。
        </p>
      )}
      {group === 'components' && (
        <p className="mt-3 text-xs text-muted-foreground">
          当前组件专属变量为 {componentGroups} 组、{componentDefinitions.length}{' '}
          项；其余组件复用共享角色。
        </p>
      )}
      {selected.description && (
        <p className="mt-3 break-words text-xs text-muted-foreground">{selected.description}</p>
      )}
    </>
  ) : (
    <p className="text-xs text-muted-foreground">选择变量查看详情。</p>
  );
  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b px-4 py-2.5">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="搜索设计变量"
            placeholder="搜索变量名称、组件或 CSS 变量…"
            className="pl-8"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <SelectInput
          aria-label="变量分类"
          className="w-full md:hidden"
          value={group}
          onValueChange={changeGroup}
          options={categories.map((category) => ({
            value: category.value,
            label: `${category.label} · ${category.count}`,
          }))}
        />
        <Label
          htmlFor={modesId}
          className="flex shrink-0 cursor-pointer items-center gap-2 text-xs text-muted-foreground"
        >
          <Checkbox id={modesId} checked={allModes} onCheckedChange={setAllModes} />
          全部模式
        </Label>
      </div>
      <div className="flex min-h-0 flex-1">
        <nav
          aria-label="变量分类导航"
          className="hidden w-[var(--rui-sidebar-width)] shrink-0 overflow-auto border-r p-2 md:block"
        >
          <div className="grid gap-0.5">
            {(() => {
              const allCat = categoryMap.get('all')!;
              return (
                <ButtonPrimitive
                  key={allCat.value}
                  type="button"
                  aria-pressed={group === allCat.value}
                  onClick={() => changeGroup(allCat.value)}
                  className="flex min-h-[var(--rui-control-height-sm)] w-full items-center justify-between gap-2 rounded-sm px-[var(--rui-menu-item-padding-x)] py-[var(--rui-menu-item-padding-y)] text-left text-sm text-muted-foreground outline-none hover:bg-accent hover:text-foreground aria-pressed:bg-accent aria-pressed:font-medium aria-pressed:text-foreground focus-visible:ring-[length:var(--rui-focus-width)] focus-visible:ring-ring"
                >
                  <span className="truncate">{allCat.label}</span>
                  <span className="font-mono text-xs tabular-nums">{allCat.count}</span>
                </ButtonPrimitive>
              );
            })()}
            {navSections.map((section) => (
              <div key={section.label} className="mt-3 grid gap-0.5">
                <div className="px-[var(--rui-menu-item-padding-x)] pb-1 text-xs font-medium text-muted-foreground">
                  {section.label}
                </div>
                {section.values.map((key) => {
                  const category = categoryMap.get(key);
                  if (!category) return null;
                  return (
                    <ButtonPrimitive
                      key={category.value}
                      type="button"
                      aria-pressed={group === category.value}
                      onClick={() => changeGroup(category.value)}
                      className="flex min-h-[var(--rui-control-height-sm)] w-full items-center justify-between gap-2 rounded-sm px-[var(--rui-menu-item-padding-x)] py-[var(--rui-menu-item-padding-y)] text-left text-sm text-muted-foreground outline-none hover:bg-accent hover:text-foreground aria-pressed:bg-accent aria-pressed:font-medium aria-pressed:text-foreground focus-visible:ring-[length:var(--rui-focus-width)] focus-visible:ring-ring"
                    >
                      <span className="truncate">{category.label}</span>
                      <span className="font-mono text-xs tabular-nums">{category.count}</span>
                    </ButtonPrimitive>
                  );
                })}
              </div>
            ))}
          </div>
        </nav>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {group === 'components' && componentNamespaces.length > 0 && (
            <div className="flex shrink-0 flex-wrap gap-1 border-b px-3 py-2" aria-label="按组件筛选">
              <Button
                variant={componentFilter === 'all' ? 'secondary' : 'ghost'}
                size="xs"
                onClick={() => {
                  setComponentFilter('all');
                  setSelectedPath('');
                }}
              >
                全部
              </Button>
              {componentNamespaces.map(([comp, count]) => (
                <Button
                  key={comp}
                  variant={componentFilter === comp ? 'secondary' : 'ghost'}
                  size="xs"
                  onClick={() => {
                    setComponentFilter(comp);
                    setSelectedPath('');
                  }}
                >
                  {comp}
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {count}
                  </span>
                </Button>
              ))}
            </div>
          )}
          <div
            role="region"
            aria-label="设计变量列表"
            tabIndex={0}
            className="rui-scroll-focus min-h-0 flex-1 divide-y divide-border/50 overflow-auto px-2 py-1"
          >
            {filtered.map((token) => {
              const tokenValue = value(token);
              return (
                <ButtonPrimitive
                  key={token.path}
                  type="button"
                  data-token-path={token.path}
                  aria-label={`查看变量 ${token.path}`}
                  aria-pressed={selected?.path === token.path}
                  onClick={() => {
                    setSelectedPath(token.path);
                    setShowAllUsers(false);
                    setDetailsOpen(true);
                  }}
                  className="flex w-full min-w-0 items-center gap-3 rounded-sm px-[var(--rui-menu-item-padding-x)] py-2 text-left outline-none hover:bg-accent aria-pressed:bg-accent focus-visible:ring-[length:var(--rui-focus-width)] focus-visible:ring-ring"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground" title={token.path}>
                      {name(token)}
                    </span>
                    {shortName(token) !== name(token) && (
                      <code
                        className="block truncate font-mono text-xs text-muted-foreground"
                        title={token.cssVariable ?? token.path}
                      >
                        {shortName(token)}
                      </code>
                    )}
                  </span>
                  <code
                    className="max-w-[45%] truncate font-mono text-xs text-muted-foreground tabular-nums"
                    title={tokenValue}
                  >
                    {dimension(tokenValue, current.rootSize)}
                  </code>
                  {token.type === 'color' && (
                    <span
                      aria-hidden="true"
                      className="size-5 shrink-0 rounded-sm ring-1 ring-foreground/20"
                      style={{ backgroundColor: tokenValue }}
                    />
                  )}
                </ButtonPrimitive>
              );
            })}
            {!filtered.length && (
              <p className="p-[var(--rui-content-padding)] text-sm text-muted-foreground">
                没有匹配的变量。
              </p>
            )}
          </div>
          <Collapsible
            open={detailsOpen}
            onOpenChange={setDetailsOpen}
            className="shrink-0 border-t px-[var(--rui-content-padding)] py-2 lg:hidden"
          >
            <CollapsibleTrigger variant="row">变量详情</CollapsibleTrigger>
            <CollapsibleContent>
              <div
                role="region"
                aria-label="当前变量的详细定义"
                tabIndex={0}
                className="rui-scroll-focus mt-3 max-h-48 overflow-auto"
              >
                {details}
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
        <aside
          aria-label="变量详情"
          tabIndex={0}
          className="rui-scroll-focus hidden w-[var(--rui-inspector-width)] min-w-0 shrink-0 overflow-auto border-l p-[var(--rui-content-padding)] lg:block"
        >
          {details}
        </aside>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5">
        <span role="status" className="text-xs text-muted-foreground tabular-nums">
          {filtered.length} 条结果 · 完整源定义 {definitions.length} 条
        </span>
        <Button variant="outline" size="xs" onClick={onExport}>
          <Download aria-hidden="true" />
          导出完整 JSON
        </Button>
      </div>
    </>
  );
}
