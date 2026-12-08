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
  PanelLeft,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  Badge,
  Button,
  Input,
  Label,
  Progress,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useRingTheme,
} from '@ringkits/ui/basic';
import { CodeBlock } from '@ringkits/ui/content';
import { TokenReference } from './TokenReference';
import { version } from '../package.json';
import { sitePath } from './routes';
import { repository, SiteFrame, storybookUrl } from './site/SiteFrame';
import './home.css';
import { HomeShowcase } from './HomeShowcase';
import manifest from './catalog-manifest.json';

const example = `import { Button, Input } from '@ringkits/ui/basic';\n\nexport function SearchBar() {\n  return (\n    <div className="flex gap-2">\n      <Input aria-label="搜索项目" />\n      <Button>搜索</Button>\n    </div>\n  );\n}`;
const start = `npm install @ringkits/ui @ringkits/tokens\n\n# 应用入口引入主题与组件样式\n# import '@ringkits/tokens/css';\n# import '@ringkits/ui/styles.css';`;
const initialTasks = [
  { title: '统一表单与设置', area: '基础组件', done: true },
  { title: '组织文件与数据', area: '复杂组件', done: false },
  { title: '预览文档与代码', area: '内容展示', done: false },
];

function WorkspacePreview() {
  const [query, setQuery] = useState('');
  const [tasks, setTasks] = useState(initialTasks);
  const [notifications, setNotifications] = useState(true);
  const [autosave, setAutosave] = useState(false);
  const completed = tasks.filter((task) => task.done).length;
  const visible = tasks.filter((task) => `${task.title}${task.area}`.includes(query));
  return (
    <div className="home-workspace">
      <div className="home-workspace-bar">
        <span className="flex items-center gap-2">
          <PanelLeft className="size-4" />
          个人工作区
        </span>
        <span className="text-xs text-muted-foreground">交互示例 · 本地状态</span>
      </div>
      <div className="home-workspace-body">
        <aside className="home-workspace-nav" aria-label="示例组件入口">
          <span className="text-xs text-muted-foreground">工作面</span>
          <SiteLink href={sitePath('docs/components/workspace')}>
            <Blocks className="size-4" />
            项目概览
          </SiteLink>
          <SiteLink href={sitePath('docs/components/data-table')}>
            <Braces className="size-4" />
            数据与文件
          </SiteLink>
          <SiteLink href={sitePath('templates/chat')}>
            <Sparkles className="size-4" />
            AI 助手
          </SiteLink>
          <span className="mt-auto text-xs text-muted-foreground">React · Ring UI</span>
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
            用 React 构建表单、数据表格和文档工作台。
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
          <div className="home-stack">
            <span>React</span>
            <span>TypeScript</span>
            <span>Tailwind CSS</span>
            <span>Base UI</span>
          </div>
        </section>
        <HomeShowcase />
        <section className="home-section home-container" aria-label="交互工作区展示">
          <div className="home-section-heading mb-8">
            <h2>组件之外，也有完整工作面。</h2>
            <p>把输入、表格和设置组合起来，体验一个可以操作的本地工作区。</p>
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
            <span className="text-sm text-muted-foreground">给编码助手</span>
            <h2>文档也可以被机器阅读。</h2>
            <p>
              每一页都有干净的 Markdown 镜像。把索引交给 Cursor 或 Claude Code，再按需打开具体页面。
            </p>
          </div>
          <div className="home-ai-grid">
            <SiteLink className="home-ai-card" href={sitePath('llms.txt')}>
              <FileText className="size-5" />
              <h3>
                llms.txt
                <ArrowRight className="size-4" />
              </h3>
              <p>全部文档、配方与组件的标题、说明和绝对链接。</p>
            </SiteLink>
            <SiteLink className="home-ai-card" href={sitePath('llms-full.txt')}>
              <FileText className="size-5" />
              <h3>
                llms-full.txt
                <ArrowRight className="size-4" />
              </h3>
              <p>整站全文，适合一次装入完整约束。</p>
            </SiteLink>
            <SiteLink className="home-ai-card" href={sitePath('docs/ai')}>
              <Sparkles className="size-5" />
              <h3>
                与 AI 协作
                <ArrowRight className="size-4" />
              </h3>
              <p>如何引用这些地址，以及可安装的 ring-ui skill。</p>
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
