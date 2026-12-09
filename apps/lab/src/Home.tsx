import { DataTable } from '@ringkits/ui/complex';
import { SiteLink, ActionLink } from './site/SiteLink';
import { useState } from 'react';
import {
  ArrowRight,
  Blocks,
  Braces,
  Check,
  CheckCheck,
  ExternalLink,
  FileText,
  Moon,
  PanelLeft,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  Input,
  Label,
  Progress,
  RingThemeProvider,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useRingTheme,
  type ColorPalette,
  type NeutralPalette,
  type ThemeScale,
  type ThemeSurfaceStyle,
} from '@ringkits/ui/basic';
import { CodeBlock } from '@ringkits/ui/content';
import { themeTokens } from '@ringkits/tokens/themes';
import {
  defaultThemeRadiusRem,
  ThemeParameter,
  themeScaleParameters,
} from '../../../packages/ui/src/basic/theme-parameter';
import { neutralColorLabel, primaryColorLabel } from './theme-color-labels';
import { TokenReference } from './TokenReference';
import { version } from '../package.json';
import { sitePath } from './routes';
import { repository, SiteFrame, storybookUrl } from './site/SiteFrame';
import './home.css';
import manifest from './catalog-manifest.json';

const example = `import { Button, Input } from '@ringkits/ui/basic';\n\nexport function SearchBar() {\n  return (\n    <div className="flex gap-2">\n      <Input aria-label="搜索项目" />\n      <Button>搜索</Button>\n    </div>\n  );\n}`;
const start = `npm install @ringkits/ui @ringkits/tokens\n\n# 应用入口引入主题与组件样式\n# import '@ringkits/tokens/css';\n# import '@ringkits/ui/styles.css';`;
const initialTasks = [
  { title: '统一表单与设置', area: '基础组件', done: true },
  { title: '组织文件与数据', area: '复杂组件', done: false },
  { title: '预览文档与代码', area: '内容展示', done: false },
];

type AccentChoice = 'neutral' | ColorPalette;
type NeutralChoice = 'graphite' | NeutralPalette;

function ColorDot({ value, action = false }: { value: string; action?: boolean }) {
  const color =
    value === 'graphite'
      ? 'var(--rui-text-muted)'
      : action && value === 'neutral'
        ? 'var(--rui-text)'
        : themeTokens.paletteVariables[value]['500'];
  return (
    <span
      aria-hidden="true"
      className="size-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: color }}
    />
  );
}

function WorkspacePreview() {
  const siteTheme = useRingTheme();
  const [mode, setMode] = useState<'dark' | 'light' | undefined>(undefined);
  const [surfaceStyle, setSurfaceStyle] = useState<ThemeSurfaceStyle>('card');
  const [density, setDensity] = useState<number>(0.5);
  const [radius, setRadius] = useState<number>(defaultThemeRadiusRem);
  const [scale, setScale] = useState<ThemeScale>({});
  const [primary, setPrimary] = useState<AccentChoice>('neutral');
  const [neutral, setNeutral] = useState<NeutralChoice>('graphite');
  const [query, setQuery] = useState('');
  const [tasks, setTasks] = useState(initialTasks);
  const [notifications, setNotifications] = useState(true);
  const [autosave, setAutosave] = useState(false);

  const activeMode = mode ?? siteTheme?.scheme ?? 'dark';
  const completed = tasks.filter((task) => task.done).length;
  const visible = tasks.filter((task) => `${task.title}${task.area}`.includes(query));
  const hasScaleOverride = Object.values(scale).some((value) => value !== undefined && value !== 1);
  const isCustomized =
    mode !== undefined ||
    surfaceStyle !== 'card' ||
    density !== 0.5 ||
    radius !== defaultThemeRadiusRem ||
    hasScaleOverride ||
    primary !== 'neutral' ||
    neutral !== 'graphite';

  function resetTheme() {
    setMode(undefined);
    setSurfaceStyle('card');
    setDensity(0.5);
    setRadius(defaultThemeRadiusRem);
    setScale({});
    setPrimary('neutral');
    setNeutral('graphite');
  }

  return (
    <div className="home-studio">
      <RingThemeProvider
        mode={mode}
        surfaceStyle={surfaceStyle}
        density={density}
        scale={scale}
        radius={`${radius}rem`}
        colors={{
          primary,
          ...(neutral === 'graphite' ? {} : { neutral }),
        }}
        className="home-workspace"
        style={{ display: 'block' }}
      >
        <div className="home-workspace-bar">
          <span className="flex items-center gap-2">
            <PanelLeft className="size-4" />
            个人工作区
          </span>
          <span className="text-xs text-muted-foreground">交互示例 · 本地状态</span>
        </div>
        <div className="home-workspace-body">
          <aside className="home-workspace-nav" aria-label="示例组件入口">
            <span className="home-workspace-nav-heading">工作面</span>
            <SiteLink className="is-active" href={sitePath('docs/components/workspace')}>
              <Blocks className="size-3.5 shrink-0" />
              项目概览
            </SiteLink>
            <SiteLink href={sitePath('docs/components/data-table')}>
              <Braces className="size-3.5 shrink-0" />
              数据与文件
            </SiteLink>
            <SiteLink href={sitePath('templates/chat')}>
              <Sparkles className="size-3.5 shrink-0" />
              AI 助手
            </SiteLink>
            <span className="home-workspace-nav-foot">Ring UI</span>
          </aside>
          <div className="home-workspace-main">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">把工作放在中心</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  从一套共享组件开始，组织自己的工作流。
                </p>
              </div>
              <Badge variant="secondary">本地示例</Badge>
            </div>
            <Tabs defaultValue="preview" className="mt-5">
              <TabsList aria-label="展示方式">
                <TabsTrigger value="preview">界面预览</TabsTrigger>
                <TabsTrigger value="code">查看代码</TabsTrigger>
              </TabsList>
              <TabsContent value="preview" className="mt-4">
                <div className="home-preview-columns">
                  <div className="min-w-0">
                    <div className="relative mb-3">
                      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        className="pl-9"
                        aria-label="筛选示例任务"
                        placeholder="搜索任务…"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                      />
                    </div>
                    <DataTable mode="basic">
                      <DataTable.Header>
                        <DataTable.Row>
                          <DataTable.Head>任务</DataTable.Head>
                          <DataTable.Head>状态</DataTable.Head>
                          <DataTable.Head className="text-right">操作</DataTable.Head>
                        </DataTable.Row>
                      </DataTable.Header>
                      <DataTable.Body>
                        {visible.map((task) => (
                          <DataTable.Row key={task.title}>
                            <DataTable.Cell>
                              <div className="font-medium">{task.title}</div>
                              <div className="text-xs text-muted-foreground">{task.area}</div>
                            </DataTable.Cell>
                            <DataTable.Cell>
                              <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs text-muted-foreground">
                                {task.done && <Check className="size-3" />}
                                {task.done ? '已完成' : '待处理'}
                              </span>
                            </DataTable.Cell>
                            <DataTable.Cell className="text-right">
                              <Button
                                size="icon-xs"
                                variant="ghost"
                                aria-label={`${task.done ? '重新打开' : '完成'}${task.title}`}
                                onClick={() =>
                                  setTasks((items) =>
                                    items.map((item) =>
                                      item === task ? { ...item, done: !item.done } : item,
                                    ),
                                  )
                                }
                              >
                                <CheckCheck />
                              </Button>
                            </DataTable.Cell>
                          </DataTable.Row>
                        ))}
                        {!visible.length && (
                          <DataTable.Row>
                            <DataTable.Cell colSpan={3} className="text-center text-muted-foreground">
                              没有匹配的任务
                            </DataTable.Cell>
                          </DataTable.Row>
                        )}
                      </DataTable.Body>
                    </DataTable>
                  </div>
                  <div className="home-settings">
                    <h3 className="text-sm font-medium">工作偏好</h3>
                    <div className="flex items-center justify-between gap-3">
                      <Label htmlFor="home-notifications">任务通知</Label>
                      <Switch
                        id="home-notifications"
                        checked={notifications}
                        onCheckedChange={setNotifications}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <Label htmlFor="home-autosave">自动保存</Label>
                      <Switch id="home-autosave" checked={autosave} onCheckedChange={setAutosave} />
                    </div>
                    <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                      <span>示例进度</span>
                      <span>
                        {completed} / {tasks.length}
                      </span>
                    </div>
                    <Progress aria-label="示例任务进度" value={(completed / tasks.length) * 100} />
                    <p className="text-xs text-muted-foreground">
                      点击任务操作，体验共享状态与反馈。
                    </p>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="code" className="mt-4">
                <CodeBlock code={example} language="tsx" filename="search-bar.tsx" />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </RingThemeProvider>
      <aside className="home-theme-panel" aria-label="实时主题调节">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-medium">主题配置</h3>
          {isCustomized && (
            <Button size="xs" variant="ghost" onClick={resetTheme}>
              <RotateCcw className="size-3" />
              重置
            </Button>
          )}
        </div>
        <div className="grid gap-1.5" role="group" aria-label="工作区明暗模式">
          <span className="text-xs text-muted-foreground">外观</span>
          <div className="flex gap-1 rounded-lg bg-muted/50 p-1">
            <Button
              size="sm"
              variant={activeMode === 'light' ? 'secondary' : 'ghost'}
              className="flex-1 gap-1"
              aria-pressed={activeMode === 'light'}
              onClick={() => setMode('light')}
            >
              <Sun className="size-3.5" aria-hidden="true" />
              浅色
            </Button>
            <Button
              size="sm"
              variant={activeMode === 'dark' ? 'secondary' : 'ghost'}
              className="flex-1 gap-1"
              aria-pressed={activeMode === 'dark'}
              onClick={() => setMode('dark')}
            >
              <Moon className="size-3.5" aria-hidden="true" />
              深色
            </Button>
          </div>
        </div>
        <div className="grid gap-1.5" role="group" aria-label="工作区表面风格">
          <span className="text-xs text-muted-foreground">表面风格</span>
          <div className="flex gap-1 rounded-lg bg-muted/50 p-1">
            <Button
              size="sm"
              variant={surfaceStyle === 'card' ? 'secondary' : 'ghost'}
              className="flex-1"
              aria-pressed={surfaceStyle === 'card'}
              onClick={() => setSurfaceStyle('card')}
            >
              标准
            </Button>
            <Button
              size="sm"
              variant={surfaceStyle === 'tactile' ? 'secondary' : 'ghost'}
              className="flex-1"
              aria-pressed={surfaceStyle === 'tactile'}
              onClick={() => setSurfaceStyle('tactile')}
            >
              轻立体
            </Button>
          </div>
        </div>
        <div className="-mx-2 grid gap-0.5 border-y border-border py-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" className="w-full justify-between px-2" />}
              aria-label={`工作区主色 ${primaryColorLabel(primary)}`}
            >
              <span>主色</span>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                <ColorDot value={primary} action />
                {primaryColorLabel(primary)}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44" aria-label="选择工作区主色">
              <DropdownMenuRadioGroup
                value={primary}
                onValueChange={(value) => setPrimary(value as AccentChoice)}
              >
                {(['neutral', ...Object.keys(themeTokens.colors)] as AccentChoice[]).map((value) => (
                  <DropdownMenuRadioItem
                    key={value}
                    value={value}
                    closeOnClick={false}
                    label={primaryColorLabel(value)}
                  >
                    <ColorDot value={value} action />
                    {primaryColorLabel(value)}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" className="w-full justify-between px-2" />}
              aria-label={`工作区底色色系 ${neutralColorLabel(neutral)}`}
            >
              <span>底色色系</span>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                <ColorDot value={neutral} />
                {neutralColorLabel(neutral)}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44" aria-label="选择工作区底色色系">
              <DropdownMenuRadioGroup
                value={neutral}
                onValueChange={(value) => setNeutral(value as NeutralChoice)}
              >
                {(['graphite', ...Object.keys(themeTokens.neutrals)] as NeutralChoice[]).map(
                  (value) => (
                    <DropdownMenuRadioItem
                      key={value}
                      value={value}
                      closeOnClick={false}
                      label={neutralColorLabel(value)}
                    >
                      <ColorDot value={value} />
                      {neutralColorLabel(value)}
                    </DropdownMenuRadioItem>
                  ),
                )}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <ThemeParameter
          label="界面密度"
          percentage
          value={density}
          onChange={setDensity}
          min={0}
          max={1}
          largeStep={0.1}
        />
        {themeScaleParameters.map(({ key, ...field }) => (
          <ThemeParameter
            key={key}
            {...field}
            unit="×"
            value={scale[key] ?? 1}
            onChange={(value) => setScale((current) => ({ ...current, [key]: value }))}
          />
        ))}
        <ThemeParameter
          label="圆角基准"
          min={0}
          max={1.25}
          unit="rem"
          value={radius}
          onChange={setRadius}
        />
      </aside>
    </div>
  );
}

function ThemeSwatchLabel() {
  const theme = useRingTheme();
  return (
    <span className="text-muted-foreground">{theme?.scheme === 'light' ? '浅色' : '深色'}</span>
  );
}

export function Home() {
  const [tokensOpen, setTokensOpen] = useState(false);
  return (
    <SiteFrame section="home" title="Ring UI · 从组件，到完整应用">
      <main id="site-main">
        <section className="home-hero">
          <SiteLink
            href={`${repository}/commits/main`}
            className="home-version"
            target="_blank"
            rel="noreferrer"
          >
            <span className="size-2 rounded-full bg-foreground" />
            {manifest.total} 个组件 · Ring UI {version}
            <ArrowRight className="size-3" />
          </SiteLink>
          <h1>
            从组件，<span className="home-title-gradient">到完整应用</span>。
          </h1>
          <p>
            一套统一组件系统，构建表单、数据表格与高密桌面工作台。
          </p>
          <div className="home-hero-actions">
            <ActionLink
              size="xl"
              className="rounded-full text-[length:var(--rui-text-md)]"
              href={sitePath('docs/components')}
            >
              浏览组件
              <ArrowRight />
            </ActionLink>
            <ActionLink
              size="xl"
              className="rounded-full text-[length:var(--rui-text-md)]"
              variant="secondary"
              href={sitePath('docs/installation')}
            >
              开始使用
            </ActionLink>
          </div>
        </section>
        <section className="home-section home-container home-workspace-section" aria-label="交互工作区展示">
          <div className="home-section-heading mb-6">
            <h2>一套组件，适配不同产品风格。</h2>
            <p>
              在右侧自由调节外观、表面质感、色板、密度与圆角，左侧工作区内的所有组件都会同步响应。
            </p>
          </div>
          <WorkspacePreview />
          <div className="home-showcase-more">
            <SiteLink className="home-link" href={sitePath('templates')}>
              探索应用模板
              <ArrowRight className="size-4" />
            </SiteLink>
          </div>
        </section>
        <section id="design" className="home-section home-container home-design">
          <div className="home-section-heading">
            <span className="text-sm text-muted-foreground">设计语言</span>
            <h2>
              风格属于你，
              <br />
              一致性由系统维护。
            </h2>
            <p>
              中性灰阶、克制的边界、明确的焦点。颜色、间距、尺寸与 <code>--rui-radius</code>{' '}
              来自共享 tokens，深浅主题从控件延伸到浮层。
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button variant="outline" onClick={() => setTokensOpen(true)}>
                查看设计变量
                <ArrowRight />
              </Button>
              <ActionLink variant="ghost" href={sitePath('docs/theming')}>
                阅读主题文档
                <ArrowRight />
              </ActionLink>
            </div>
          </div>
          <div className="home-token-panel">
            <div className="flex justify-between text-sm">
              <span>一个主题，所有组件</span>
              <ThemeSwatchLabel />
            </div>
            <div className="home-swatches">
              <div className="bg-background">画布</div>
              <div className="bg-card">表面</div>
              <div className="bg-muted">辅助</div>
              <div className="bg-primary text-primary-foreground">操作</div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button>主要操作</Button>
              <Button variant="outline">次要操作</Button>
              <Badge variant="secondary">共享样式</Badge>
            </div>
            <div className="border-t border-border pt-4 text-xs text-muted-foreground">
              语义颜色 / 统一尺寸 / 键盘焦点 / 中文内容
            </div>
          </div>
        </section>
        <section id="start" className="home-section home-container home-start">
          <div className="home-section-heading">
            <span className="text-sm text-muted-foreground">快速开始</span>
            <h2>把组件，带进你的项目。</h2>
            <p>
              通过 npm 安装组件与设计 tokens，在应用入口引入样式即可使用。仓库同时提供
              Storybook、统一组件文档和应用模板。
            </p>
            <div className="mt-5 flex flex-wrap gap-4">
              <SiteLink className="home-link" href={sitePath('docs/installation')}>
                安装说明
                <ArrowRight className="size-3" />
              </SiteLink>
              <SiteLink className="home-link" href={sitePath('docs/getting-started')}>
                快速开始
                <ArrowRight className="size-3" />
              </SiteLink>
              <SiteLink className="home-link" href={storybookUrl}>
                打开 Storybook
                <ArrowRight className="size-3" />
              </SiteLink>
            </div>
          </div>
          <div className="min-w-0">
            <CodeBlock code={start} language="bash" filename="快速开始" />
          </div>
        </section>
        <section id="ai-docs" className="home-section home-container">
          <div className="home-section-heading">
            <span className="text-sm text-muted-foreground">AI 编程助手</span>
            <h2>直接喂给 AI，写页面少踩坑。</h2>
            <p>
              所有组件用法和 API 都整理成了纯文本索引。把下面的链接发给 Cursor、Claude Code 或
              Codex，它就能照着正确写法直接生成代码。
            </p>
          </div>
          <div className="home-ai-grid">
            <SiteLink className="home-ai-card" href={sitePath('llms.txt')}>
              <FileText className="size-5" />
              <h3>
                llms.txt
                <ArrowRight className="size-4" />
              </h3>
              <p>全部组件和文档的目录清单，AI 需要用哪个再按需读取。</p>
            </SiteLink>
            <SiteLink className="home-ai-card" href={sitePath('llms-full.txt')}>
              <FileText className="size-5" />
              <h3>
                llms-full.txt
                <ArrowRight className="size-4" />
              </h3>
              <p>整站完整文档打包成一份文本，适合一次性喂给大模型。</p>
            </SiteLink>
            <SiteLink className="home-ai-card" href={sitePath('docs/ai')}>
              <Sparkles className="size-5" />
              <h3>
                与 AI 协作
                <ArrowRight className="size-4" />
              </h3>
              <p>查看具体配置方式，以及可直接安装的 Ring UI 技能。</p>
            </SiteLink>
          </div>
        </section>
        <section className="home-container home-closing">
          <h2>先试用，再组合。</h2>
          <p>在文档中试用组件，在模板中体验完整工作流程。</p>
          <div className="flex flex-wrap justify-center gap-3">
            <ActionLink href={sitePath('docs/components')}>
              打开组件库
              <ArrowRight />
            </ActionLink>
            <ActionLink variant="outline" href={sitePath('templates')}>
              查看模板
              <ExternalLink />
            </ActionLink>
          </div>
        </section>
      </main>
      <TokenReference open={tokensOpen} onOpenChange={setTokensOpen} />
    </SiteFrame>
  );
}
