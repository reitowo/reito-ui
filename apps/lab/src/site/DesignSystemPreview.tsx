import { useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Keyboard, X } from 'lucide-react';
import {
  Badge,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Label,
  Listbox,
  RingThemeProvider,
  SelectInput,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toggle,
  useRingTheme,
} from '@ringkits/ui/basic';
import { DataTable, SettingsRow, SettingsSection } from '@ringkits/ui/complex';
import {
  defaultThemeRadiusRem,
  ThemeParameter,
} from '../../../../packages/ui/src/basic/theme-parameter';
import { densityPosition } from '../theme-preferences';
import { sitePath } from '../routes';
import { SiteLink } from './SiteLink';
import { designSystemPages, type DesignSystemSlug } from './design-system-pages';
import './design-system.css';

const [, surfaces, geometry, focus] = designSystemPages;

function TopicArtwork({ topic }: { topic: string }) {
  if (topic === 'surfaces') {
    return (
      <div className="design-topic-art" data-topic="surfaces" aria-hidden="true">
        <div className="design-art-surface-stack">
          <div className="design-art-layer-card">
            <div className="design-art-row">
              <span className="design-art-line design-art-line-md" />
              <span className="design-art-switch">
                <span />
              </span>
            </div>
            <div className="design-art-row">
              <span className="design-art-line design-art-line-sm" />
              <span className="design-art-chip" />
            </div>
          </div>
          <div className="design-art-layer-popover">
            <span className="design-art-menu-row is-active" />
            <span className="design-art-menu-row" />
          </div>
        </div>
      </div>
    );
  }

  if (topic === 'geometry') {
    return (
      <div className="design-topic-art" data-topic="geometry" aria-hidden="true">
        <div className="design-art-geometry-frame">
          <div className="design-art-geometry-inner">
            <div className="design-art-geometry-bar">
              <span className="design-art-pill is-primary" />
              <span className="design-art-pill" />
            </div>
            <div className="design-art-geometry-meta">
              <span>32px</span>
              <span>4px</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="design-topic-art" data-topic="focus" aria-hidden="true">
      <div className="design-art-focus-stage">
        <div className="design-art-focus-controls">
          <span className="design-art-focus-btn is-outer" />
          <span className="design-art-focus-btn" />
        </div>
        <div className="design-art-focus-list">
          <span className="design-art-focus-row is-inner" />
          <span className="design-art-focus-row" />
        </div>
      </div>
    </div>
  );
}

function DesignOverview() {
  return (
    <nav className="design-topic-grid" aria-label="设计系统专题">
      {designSystemPages.slice(1).map((page) => {
        const topic = page.slug.split('/').at(-1) ?? '';
        return (
          <SiteLink className="design-topic" href={sitePath('docs/' + page.slug)} key={page.slug}>
            <TopicArtwork topic={topic} />
            <div className="design-topic-body">
              <span className="design-topic-name">
                <span>{page.title}</span>
                <ArrowUpRight className="design-topic-arrow size-4" aria-hidden="true" />
              </span>
              <span className="design-topic-desc">{page.description}</span>
            </div>
          </SiteLink>
        );
      })}
    </nav>
  );
}

const modes = [
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
] as const;
const styles = [
  { value: 'card', label: '标准' },
  { value: 'tactile', label: '轻立体' },
] as const;

const surfaceLadder = [
  { name: '画布', token: 'bg', role: 'bg' },
  { name: '面板', token: 'surface', role: 'surface' },
  { name: '浮层', token: 'elevated', role: 'elevated' },
  { name: '悬停', token: 'hover', role: 'hover' },
  { name: '主操作', token: 'primary', role: 'primary' },
] as const;

function Options<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <ButtonGroup aria-label={label}>
      {options.map((option) => (
        <Button
          key={option.value}
          size="sm"
          variant={option.value === value ? 'secondary' : 'outline'}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </ButtonGroup>
  );
}

function SurfacePreview() {
  const theme = useRingTheme();
  const [mode, setMode] = useState<'light' | 'dark'>();
  const [style, setStyle] = useState<'card' | 'tactile'>();
  const [name, setName] = useState('设计工作区');
  const [reminders, setReminders] = useState(true);
  const [status, setStatus] = useState('');
  const nameId = useId();
  const activeMode = mode ?? theme?.scheme ?? 'dark';
  const activeStyle = style ?? theme?.surfaceStyle ?? 'card';
  return (
    <div className="design-stage">
      <div className="design-stage-bar">
        <div className="design-preview-tools">
          <Options label="预览明暗" options={modes} value={activeMode} onChange={setMode} />
          <Options label="预览表面风格" options={styles} value={activeStyle} onChange={setStyle} />
        </div>
        <div className="design-stage-meta">
          <Badge variant="outline">{activeMode === 'light' ? 'Light' : 'Dark'}</Badge>
          <Badge variant="secondary">{activeStyle === 'tactile' ? 'Tactile' : 'Standard'}</Badge>
        </div>
      </div>
      <RingThemeProvider
        mode={mode}
        surfaceStyle={style}
        className="design-surface-canvas"
        style={{ display: 'grid' }}
      >
        <div className="design-swatch-strip" aria-label="表面层级色阶">
          {surfaceLadder.map((item) => (
            <div key={item.role} className="design-swatch-item">
              <span className="design-swatch-chip" data-role={item.role} aria-hidden="true" />
              <div className="design-swatch-text">
                <span>{item.name}</span>
                <code>{item.token}</code>
              </div>
            </div>
          ))}
        </div>
        <SettingsSection title="工作区设置">
          <SettingsRow label="工作区名称" htmlFor={nameId}>
            <Input
              id={nameId}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setStatus('');
              }}
            />
          </SettingsRow>
          <SettingsRow label="桌面提醒">
            <Switch
              checked={reminders}
              aria-label="桌面提醒"
              onCheckedChange={(checked) => {
                setReminders(checked);
                setStatus('');
              }}
            />
          </SettingsRow>
        </SettingsSection>
        <div className="design-panel-actions">
          <Button onClick={() => setStatus('已保存')}>保存</Button>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
              更多操作 <ChevronDown aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(name);
                    setStatus('已复制工作区名称');
                  } catch {
                    setStatus('复制失败，可直接选中名称复制');
                  }
                }}
              >
                复制工作区名称
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setName('设计工作区');
                  setReminders(true);
                  setStatus('已恢复默认');
                }}
              >
                恢复默认
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <span role="status" className="text-sm text-muted-foreground">
            {status}
          </span>
        </div>
      </RingThemeProvider>
    </div>
  );
}

const controls = [
  { label: '按钮', selector: '[data-slot="button"]' },
  { label: '输入', selector: '[data-slot="input"]' },
  { label: '选择器', selector: '[data-slot="select-trigger"]' },
];
const displayHeight = (value: number) => String(Math.round(value * 10) / 10);

function ControlHeights() {
  const group = useRef<HTMLDivElement>(null);
  const [heights, setHeights] = useState<number[]>([]);
  const [gap, setGap] = useState('');
  useLayoutEffect(() => {
    const layout = group.current;
    if (!layout) return;
    const elements = controls.map(({ selector }) => layout.querySelector(selector));
    const measure = () => {
      setHeights(elements.map((element) => element?.getBoundingClientRect().height ?? 0));
      setGap(displayHeight(Number.parseFloat(getComputedStyle(layout).columnGap)) + ' px');
    };
    const observer = new ResizeObserver(measure);
    elements.forEach((element) => {
      if (element) observer.observe(element);
    });
    observer.observe(layout);
    measure();
    return () => observer.disconnect();
  }, []);
  return (
    <div className="design-control-study">
      <div className="design-zone-label">同行控件对齐</div>
      <div ref={group} className="design-controls">
        <div className="design-control-action">
          <Button type="button" onClick={() => group.current?.querySelector('input')?.focus()}>
            编辑名称
          </Button>
        </div>
        <div className="design-control-grow">
          <Input aria-label="项目名称" defaultValue="设计工作区" />
        </div>
        <div className="design-control-select">
          <SelectInput
            aria-label="项目可见性"
            defaultValue="team"
            options={[
              { value: 'team', label: '团队可见' },
              { value: 'private', label: '仅自己' },
            ]}
          />
        </div>
      </div>
      <dl className="design-measurements" aria-label="实时尺寸">
        {controls.map(({ label }, index) => (
          <div key={label} className="design-metric-pill">
            <dt>{label}</dt>
            <dd>{heights[index] ? displayHeight(heights[index]) + ' px' : '—'}</dd>
          </div>
        ))}
        <div className="design-metric-pill">
          <dt>间距</dt>
          <dd>{gap || '—'}</dd>
        </div>
      </dl>
    </div>
  );
}

function GeometryPreview() {
  const theme = useRingTheme();
  const [density, setDensity] = useState(() => densityPosition(theme?.density ?? 'compact'));
  const [radius, setRadius] = useState(defaultThemeRadiusRem);
  return (
    <div className="design-stage">
      <div className="design-stage-bar design-stage-bar-sliders">
        <div className="design-parameter-grid">
          <ThemeParameter
            label="界面密度"
            value={density}
            onChange={setDensity}
            min={0}
            max={1}
            largeStep={0.1}
            percentage
          />
          <ThemeParameter
            label="圆角基准"
            value={radius}
            onChange={setRadius}
            min={0}
            max={1.25}
            unit="rem"
          />
        </div>
      </div>
      <RingThemeProvider
        density={density}
        radius={radius + 'rem'}
        className="design-geometry-canvas"
        style={{ display: 'grid' }}
      >
        <ControlHeights />
        <div className="design-geometry-examples">
          <div className="design-geometry-cell">
            <div className="design-zone-label">同心圆角嵌套</div>
            <Card className="design-nesting-card">
              <CardContent className="design-nesting-inner">
                <Listbox
                  label="项目文件"
                  options={[
                    { value: 'brief', label: '项目简报' },
                    { value: 'plan', label: '执行计划' },
                  ]}
                  defaultValue="brief"
                />
              </CardContent>
            </Card>
          </div>
          <div className="design-geometry-cell">
            <div className="design-zone-label">并排连接与预设</div>
            <div className="design-geometry-panel">
              <p className="text-xs text-muted-foreground">
                连接处保持直角，外侧与弹层跟随当前圆角基准。
              </p>
              <div className="design-geometry-actions">
                <ButtonGroup>
                  <Button variant="outline" onClick={() => setRadius(Math.max(0, radius - 0.05))}>
                    收紧圆角
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setRadius(Math.min(1.25, radius + 0.05))}
                  >
                    放宽圆角
                  </Button>
                </ButtonGroup>
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="outline" />}>
                    预设 <ChevronDown aria-hidden="true" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuItem onClick={() => setRadius(0)}>直角</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setRadius(defaultThemeRadiusRem)}>
                      默认圆角
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setRadius(0.75)}>宽圆角</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>
      </RingThemeProvider>
    </div>
  );
}

function FocusPreview() {
  const [query, setQuery] = useState('界面');
  const [saved, setSaved] = useState(false);
  const [descending, setDescending] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const searchId = useId();
  const projectNameId = useId();
  const errorId = useId();
  const records = descending ? ['组件库', '工作台'] : ['工作台', '组件库'];
  return (
    <div className="design-stage">
      <div className="design-stage-bar">
        <div className="design-kbd-hint">
          <Keyboard className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span>按 Tab 切换控件，方向键移动选项，Esc 关闭菜单并归还焦点</span>
        </div>
        <span role="status" className="text-xs text-muted-foreground">
          {saved ? '已保存' : ''}
        </span>
      </div>
      <div className="design-focus">
        <div className="design-focus-zone">
          <div className="design-zone-label">外圈焦点 · 独立动作与菜单</div>
          <div className="design-preview-tools">
            <Button onClick={() => setSaved(true)}>保存</Button>
            <Toggle variant="outline" defaultPressed>
              固定
            </Toggle>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" />}>
                显示 <ChevronDown aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onClick={() => setQuery('工作台')}>工作台</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setQuery('组件库')}>组件库</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="design-focus-zone">
          <div className="design-zone-label">组合输入与校验状态</div>
          <div className="design-focus-fields">
            <div className="grid gap-1.5">
              <Label htmlFor={searchId}>搜索工作区</Label>
              <InputGroup>
                <InputGroupInput
                  id={searchId}
                  ref={input}
                  aria-label="搜索工作区"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    size="icon-xs"
                    aria-label="清除搜索"
                    disabled={!query}
                    onClick={() => {
                      setQuery('');
                      input.current?.focus();
                    }}
                  >
                    <X aria-hidden="true" />
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={projectNameId}>项目名称</Label>
              <Input id={projectNameId} invalid aria-describedby={errorId} defaultValue="工作台" />
              <p id={errorId} className="text-xs text-destructive">
                已有同名项目。
              </p>
            </div>
          </div>
        </div>

        <div className="design-focus-zone">
          <div className="design-zone-label">内圈焦点 · 列表、标签与表格</div>
          <div className="design-focus-panes">
            <Listbox
              label="工作区"
              defaultValue="web"
              options={[
                { value: 'web', label: '前端' },
                { value: 'docs', label: '文档' },
                { value: 'archive', label: '归档', disabled: true },
              ]}
            />
            <Tabs defaultValue="projects">
              <TabsList aria-label="工作区视图">
                <TabsTrigger value="projects">项目</TabsTrigger>
                <TabsTrigger value="activity">活动</TabsTrigger>
              </TabsList>
              <TabsContent value="projects">
                <DataTable mode="basic" aria-label="项目列表">
                  <DataTable.Header>
                    <DataTable.Row>
                      <DataTable.Head aria-sort={descending ? 'descending' : 'ascending'}>
                        <DataTable.SortButton
                          direction={descending ? 'descending' : 'ascending'}
                          onClick={() => setDescending(!descending)}
                        >
                          名称
                        </DataTable.SortButton>
                      </DataTable.Head>
                    </DataTable.Row>
                  </DataTable.Header>
                  <DataTable.Body>
                    {records.map((record) => (
                      <DataTable.Row key={record}>
                        <DataTable.Cell>{record}</DataTable.Cell>
                      </DataTable.Row>
                    ))}
                  </DataTable.Body>
                </DataTable>
              </TabsContent>
              <TabsContent value="activity">
                <p className="py-2 text-sm text-muted-foreground">今天更新了工作区内容。</p>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DesignSystemPreview({ slug }: { slug: DesignSystemSlug }) {
  if (slug === surfaces.slug) return <SurfacePreview />;
  if (slug === geometry.slug) return <GeometryPreview />;
  if (slug === focus.slug) return <FocusPreview />;
  return <DesignOverview />;
}
