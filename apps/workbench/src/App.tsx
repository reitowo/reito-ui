import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  FileCode2,
  Files,
  ListTodo,
  MessageSquare,
  Moon,
  Play,
  Plus,
  Settings2,
  Sun,
  X,
} from 'lucide-react';
import {
  DashboardPanel,
  DashboardGroup,
  DashboardSidebar,
  DashboardSidebarHeader,
  DashboardSidebarContent,
  DashboardSidebarFooter,
  DashboardNavbar,
  DashboardNavigationMenu,
  Text,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  ConfirmPopover,
  DiffViewer,
  SelectInput,
  Textarea,
  Input,
  KeyValueEditor,
  LogViewer,
  NumberField,
  SettingsRow,
  SettingsSection,
  Switch,
  WorkspacePane,
  type KeyValueEntry,
  type LogEntry,
} from '@ringkits/ui';
import { MarkdownContent } from '@ringkits/ui/content';
import { QueuedRequests, ReviewFiles, SettingsPreview } from './ReviewPanels.js';
import {
  fileDiff,
  initialLogs,
  initialQueue,
  resources,
  sampleReply,
  type LocalTask,
} from './data.js';

type View = 'agent' | 'files' | 'settings';
type LocalMessage = {
  id: string;
  from: 'user' | 'assistant';
  text: string;
  feedback?: 'up' | 'down';
  artifact?: boolean;
};
const firstMessages: LocalMessage[] = [
  { id: 'request', from: 'user', text: '把工作区的设置与审查流程整理得更紧凑。' },
  {
    id: 'answer',
    from: 'assistant',
    text: '先收紧共享间距，保留单列阅读。设置与文件审查各有独立入口，产物预览在需要时打开。\n\n下面是可以继续编辑的本地产物示例。',
    artifact: true,
  },
];
const viewLabels: Record<View, string> = { agent: 'Agent', files: '文件与差异', settings: '设置' };

function initialView(): View {
  const value = new URLSearchParams(location.search).get('view');
  return value === 'files' || value === 'settings' ? value : 'agent';
}

export function App() {
  const [view, setView] = useState<View>(initialView);
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  );
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 1100px)').matches);
  const [messages, setMessages] = useState<LocalMessage[]>(firstMessages);
  const [draft, setDraft] = useState('');
  const transcript = useRef<HTMLElement>(null);
  const followsLatest = useRef(true);
  const [showJump, setShowJump] = useState(false);
  const [stream, setStream] = useState<string | null>(null);
  const [support, setSupport] = useState<'artifact' | 'queue' | null>(null);
  const supportTrigger = useRef<HTMLButtonElement | null>(null);
  const serial = useRef(0);
  const [includeContext, setIncludeContext] = useState(true);
  const [model, setModel] = useState('local');
  const [tasks, setTasks] = useState<LocalTask[]>(initialQueue);
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const [notice, setNotice] = useState('所有内容都是本地示例，未连接模型或文件系统。');
  const [selectedFile, setSelectedFile] = useState('settings');
  const [workspaceName, setWorkspaceName] = useState('设计组件工作台');
  const [previewName, setPreviewName] = useState(workspaceName);
  const [settingsName, setSettingsName] = useState('设计组件工作台');
  const [parallelLimit, setParallelLimit] = useState<number | null>(2);
  const [saveHistory, setSaveHistory] = useState(true);
  const [settingsError, setSettingsError] = useState('');
  const [config, setConfig] = useState<KeyValueEntry[]>([
    { id: 'locale', key: 'locale', value: 'zh-CN' },
    { id: 'appearance', key: 'appearance', value: 'graphite' },
  ]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem('ring-workbench-theme', theme);
    } catch {
      /* In-memory theme remains available. */
    }
  }, [theme]);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1100px)');
    const update = () => setWide(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!stream) return;
    let position = 0;
    const timer = setInterval(() => {
      position = Math.min(sampleReply.length, position + 3);
      setMessages((current) =>
        current.map((message) =>
          message.id === stream ? { ...message, text: sampleReply.slice(0, position) } : message,
        ),
      );
      if (position >= sampleReply.length) setStream(null);
    }, 70);
    return () => clearInterval(timer);
  }, [stream]);

  useLayoutEffect(() => {
    if (followsLatest.current && transcript.current)
      transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [messages, view]);

  function setFeedback(id: string, vote: 'up' | 'down') {
    setMessages((current) =>
      current.map((item) =>
        item.id === id ? { ...item, feedback: item.feedback === vote ? undefined : vote } : item,
      ),
    );
  }
  async function copyMessage(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      record('已复制消息。');
    } catch {
      record('复制失败，可选中消息再复制。', 'warning');
    }
  }
  function record(message: string, level: LogEntry['level'] = 'info') {
    setNotice(message);
    if (saveHistory)
      setLogs((current) => [
        ...current,
        {
          id: `log-${serial.current++}`,
          level,
          source: 'local-ui',
          time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
          message,
        },
      ]);
  }
  function navigate(next: View) {
    setView(next);
    setSupport(null);
    const url = new URL(location.href);
    url.searchParams.set('view', next);
    history.replaceState(null, '', url);
  }
  function openSupport(next: 'artifact' | 'queue', trigger: HTMLButtonElement) {
    supportTrigger.current = trigger;
    setSupport(next);
  }
  function closeSupport() {
    setSupport(null);
    if (wide) requestAnimationFrame(() => supportTrigger.current?.focus());
  }
  function queue(text: string) {
    const id = `task-${serial.current++}`;
    setTasks((current) => [
      ...current,
      { id, title: text, status: 'queued', description: '本地请求，尚未执行' },
    ]);
  }
  function submitMessage() {
    const text = draft.trim();
    if (!text || stream) return;
    followsLatest.current = true;
    setShowJump(false);
    setDraft('');
    setMessages((current) => [
      ...current,
      { id: `message-${serial.current++}`, from: 'user', text },
    ]);
    queue(text);
    record(`本地已记录请求：${text}`);
  }
  function editMessage(text: string) {
    setDraft(text);
    document.getElementById('workbench-composer')?.querySelector('textarea')?.focus();
  }
  function changeTask(id: string, status: LocalTask['status']) {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, status } : task)));
    record(`本地队列状态已更新：${status}`);
  }
  function playSample() {
    const id = `sample-${serial.current++}`;
    setMessages((current) => [...current, { id, from: 'assistant', text: '' }]);
    setStream(id);
    record('正在播放固定的本地示例文本。');
  }
  function applyName(name: string) {
    setWorkspaceName(name);
    setPreviewName(name);
    setSettingsName(name);
    record(`本地工作区名称已更新：${name}`);
  }

  const supportContent =
    support === 'artifact' ? (
      <SettingsPreview
        name={workspaceName}
        draft={previewName}
        onDraftChange={setPreviewName}
        onApply={applyName}
        onClose={closeSupport}
      />
    ) : (
      <QueuedRequests tasks={tasks} onChange={changeTask} onClose={closeSupport} />
    );

  return (
    <DashboardGroup className="workbench-shell ring-root">
      <DashboardSidebar>
        <DashboardSidebarHeader>
          <Text variant="interface">{workspaceName}</Text>
        </DashboardSidebarHeader>
        <DashboardSidebarContent>
          <DashboardNavigationMenu
            aria-label="工作台导航"
            groups={[
              {
                label: '工作台',
                items: (
                  [
                    { id: 'agent', icon: MessageSquare },
                    { id: 'files', icon: Files },
                    { id: 'settings', icon: Settings2 },
                  ] as const
                ).map((item) => ({
                  label: viewLabels[item.id],
                  href: `#${item.id}`,
                  icon: <item.icon aria-hidden="true" />,
                  active: view === item.id,
                })),
              },
            ]}
            onNavigate={(item, event) => {
              event.preventDefault();
              navigate(item.href.slice(1) as View);
            }}
          />
        </DashboardSidebarContent>
        <DashboardSidebarFooter>
          <Text variant="caption">本地交互示例</Text>
        </DashboardSidebarFooter>
      </DashboardSidebar>
      <DashboardPanel
        header={
          <DashboardNavbar
            title="Ring Workbench"
            actions={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="切换工作台主题"
                title={theme === 'dark' ? '浅色主题' : '深色主题'}
                onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
              >
                {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
              </Button>
            }
          />
        }
      >
        {view === 'agent' && (
          <WorkspacePane
            title={messages.length ? '工作区布局探索' : '新会话'}
            scroll={false}
            className="h-full"
            actions={
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="查看任务队列"
                  onClick={(event) => openSupport('queue', event.currentTarget)}
                >
                  <ListTodo aria-hidden="true" />
                  <span>队列</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="新建本地会话"
                  onClick={() => {
                    setMessages([]);
                    setDraft('');
                    setStream(null);
                    setSupport(null);
                    record('已新建本地会话，队列和设置仍保留。');
                  }}
                >
                  <Plus aria-hidden="true" />
                </Button>
              </>
            }
          >
            <div className="workbench-agent">
              <div className="workbench-thread">
                <div className="relative flex min-h-0 flex-1 flex-col">
                  <section
                    ref={transcript}
                    tabIndex={0}
                    aria-label="工作台对话"
                    className="min-h-0 flex-1 overflow-y-auto"
                    onScroll={(event) => {
                      const el = event.currentTarget;
                      followsLatest.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
                      setShowJump(!followsLatest.current);
                    }}
                  >
                    <div className="mx-auto grid w-full max-w-[var(--rui-reading-width)] gap-[var(--rui-message-gap)] p-[var(--rui-content-padding)]">
                      {!messages.length && (
                        <div className="flex flex-wrap gap-2" aria-label="示例请求">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => editMessage('检查工作区布局与共享间距')}
                          >
                            检查布局
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => editMessage('检查键盘焦点和窄屏显示')}
                          >
                            检查焦点
                          </Button>
                        </div>
                      )}
                      {messages.map((message) => (
                        <article
                          key={message.id}
                          aria-label={message.from === 'user' ? '你的消息' : '助手的消息'}
                          className={message.from === 'user' ? 'workbench-user-message' : 'min-w-0'}
                        >
                          <MarkdownContent value={message.text} />
                          {message.artifact && (
                            <div className="mt-2">
                              <Collapsible>
                                <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
                                  查看共享设计规范
                                </CollapsibleTrigger>
                                <CollapsibleContent className="text-sm text-muted-foreground">
                                  示例使用共享间距和阅读宽度。
                                </CollapsibleContent>
                              </Collapsible>
                              <Button
                                variant="outline"
                                size="sm"
                                aria-label="打开 WorkspaceSettings.tsx 预览"
                                onClick={(event) => openSupport('artifact', event.currentTarget)}
                              >
                                <FileCode2 aria-hidden="true" />
                                WorkspaceSettings.tsx
                              </Button>
                            </div>
                          )}
                          <div className="mt-1 flex flex-wrap gap-1">
                            <Button
                              size="xs"
                              variant="ghost"
                              onClick={() => void copyMessage(message.text)}
                            >
                              复制消息
                            </Button>
                            {message.from === 'user' ? (
                              <Button
                                size="xs"
                                variant="ghost"
                                onClick={() => editMessage(message.text)}
                              >
                                编辑消息
                              </Button>
                            ) : (
                              <>
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  onClick={() => {
                                    queue('重试示例：' + message.text.slice(0, 40));
                                    record('本地重试请求已加入队列。');
                                  }}
                                >
                                  重试
                                </Button>
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  aria-pressed={message.feedback === 'up'}
                                  onClick={() => setFeedback(message.id, 'up')}
                                >
                                  有帮助
                                </Button>
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  aria-pressed={message.feedback === 'down'}
                                  onClick={() => setFeedback(message.id, 'down')}
                                >
                                  没有帮助
                                </Button>
                              </>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                  {showJump && (
                    <Button
                      size="sm"
                      className="absolute bottom-2 self-center"
                      onClick={() => {
                        if (transcript.current)
                          transcript.current.scrollTop = transcript.current.scrollHeight;
                      }}
                    >
                      回到最新
                    </Button>
                  )}
                </div>
                <form
                  id="workbench-composer"
                  className="workbench-composer"
                  onSubmit={(event) => {
                    event.preventDefault();
                    submitMessage();
                  }}
                >
                  <Textarea
                    aria-label="消息草稿"
                    placeholder="输入本地请求…"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (
                        event.key === 'Enter' &&
                        !event.shiftKey &&
                        !event.nativeEvent.isComposing &&
                        event.nativeEvent.keyCode !== 229
                      ) {
                        event.preventDefault();
                        submitMessage();
                      }
                    }}
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-1">
                    {includeContext && (
                      <Button
                        size="xs"
                        variant="secondary"
                        type="button"
                        aria-label="移除 workspace-settings.ts"
                        onClick={() => setIncludeContext(false)}
                      >
                        workspace-settings.ts <X aria-hidden="true" />
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label="添加当前文件为上下文"
                      disabled={includeContext}
                      onClick={() => setIncludeContext(true)}
                    >
                      <Plus aria-hidden="true" />
                    </Button>
                    <SelectInput
                      value={model}
                      onValueChange={setModel}
                      aria-label="本地示例模式"
                      options={[
                        { value: 'local', label: '本地示例' },
                        { value: 'draft', label: '仅记录请求' },
                      ]}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={stream !== null || model === 'draft'}
                      onClick={playSample}
                    >
                      <Play aria-hidden="true" />
                      播放示例
                    </Button>
                    {stream ? (
                      <Button
                        key="stop"
                        type="button"
                        size="sm"
                        onClick={() => {
                          setStream(null);
                          record('本地文本播放已停止。');
                        }}
                      >
                        停止生成
                      </Button>
                    ) : (
                      <Button key="send" type="submit" size="sm" disabled={!draft.trim()}>
                        发送消息
                      </Button>
                    )}
                  </div>
                </form>
              </div>
              {support && wide && (
                <aside
                  aria-label={support === 'artifact' ? '产物预览面板' : '任务队列面板'}
                  className="workbench-support"
                >
                  {supportContent}
                </aside>
              )}
            </div>
          </WorkspacePane>
        )}
        {view === 'files' && (
          <WorkspacePane title="文件与差异" className="h-full">
            <div className="workbench-page">
              <p className="text-xs text-muted-foreground">
                由本地数据提供的文件列表与明确行配对；这里不会读取、修改或执行文件。
              </p>
              <div className="workbench-files">
                <ReviewFiles selected={selectedFile} onSelect={setSelectedFile} />
                <div className="grid min-w-0 gap-[var(--rui-content-gap)]">
                  {selectedFile ? (
                    <>
                      <DiffViewer
                        filename={resources.find((file) => file.id === selectedFile)?.name}
                        hunks={fileDiff(selectedFile, workspaceName)}
                        defaultWrap
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        className="justify-self-start"
                        onClick={() =>
                          record(
                            `本地审查记录：已查看 ${resources.find((file) => file.id === selectedFile)?.name}`,
                          )
                        }
                      >
                        记录已查看
                      </Button>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">选择一个示例文件查看差异。</p>
                  )}
                </div>
              </div>
              <div>
                <ConfirmPopover
                  trigger={
                    <Button variant="outline" size="sm">
                      恢复检查点
                    </Button>
                  }
                  title="恢复名称修改前的设置？"
                  confirmLabel="确认恢复"
                  description="只将本地工作区名称还原为“个人工作区”，不会修改磁盘文件。"
                  onConfirm={() => applyName('个人工作区')}
                />
              </div>
              <LogViewer
                label="本地操作日志"
                entries={logs}
                virtualized={false}
                onClear={() => {
                  setLogs([]);
                  setNotice('本地操作日志已清除。');
                }}
              />
            </div>
          </WorkspacePane>
        )}
        {view === 'settings' && (
          <WorkspacePane title="工作台设置" className="h-full">
            <div className="workbench-page workbench-settings">
              <p className="text-xs text-muted-foreground">
                设置只对当前页面示例生效。主题偏好保存在此浏览器。
              </p>
              <form
                className="grid gap-[var(--rui-content-gap)]"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!settingsName.trim() || parallelLimit === null) {
                    setSettingsError('请输入工作区名称和并行数量。');
                    return;
                  }
                  setSettingsError('');
                  applyName(settingsName.trim());
                }}
                noValidate
              >
                <SettingsSection
                  title="工作区"
                  description="同一份本地状态被会话、预览和文件审查复用。"
                >
                  <SettingsRow label="工作区名称" description="用于侧栏与产物示例">
                    <Input
                      aria-label="工作区名称"
                      className="w-52 max-w-full"
                      value={settingsName}
                      onChange={(event) => setSettingsName(event.target.value)}
                      aria-invalid={!!settingsError && !settingsName.trim()}
                    />
                  </SettingsRow>
                  <SettingsRow label="操作历史" description="控制后续本地操作是否出现在日志中">
                    <Switch
                      aria-label="保留本地操作历史"
                      checked={saveHistory}
                      onCheckedChange={setSaveHistory}
                    />
                  </SettingsRow>
                </SettingsSection>
                <NumberField
                  label="示例并行数量"
                  description="用于检查数字输入，不会启动后台任务。"
                  value={parallelLimit}
                  onValueChange={setParallelLimit}
                  min={1}
                  max={4}
                  step={1}
                  className="max-w-64"
                />
                {settingsError && (
                  <p role="alert" className="text-sm text-destructive">
                    {settingsError}
                  </p>
                )}
                <Button type="submit" size="sm" className="justify-self-start">
                  保存本地设置
                </Button>
              </form>
              <KeyValueEditor
                label="本地参数"
                value={config}
                onValueChange={setConfig}
                maxRows={4}
                requireValues
                submitLabel="保存本地参数"
                onSubmit={(entries) => record(`已保存 ${entries.length} 项本地参数。`)}
              />
            </div>
          </WorkspacePane>
        )}
        <div
          role="status"
          aria-label="工作台状态"
          className="shrink-0 border-t px-[var(--rui-content-padding)] py-1 text-xs text-muted-foreground"
        >
          <span className="line-clamp-1" title={notice}>
            {notice}
          </span>
        </div>
        {!wide && (
          <Dialog
            open={support !== null}
            onOpenChange={(next) => {
              if (!next) setSupport(null);
            }}
          >
            <DialogContent
              showCloseButton={false}
              finalFocus={supportTrigger}
              className="flex max-h-[90dvh] min-w-0 flex-col gap-0 overflow-auto p-[var(--rui-content-padding)] sm:max-w-xl"
            >
              <DialogTitle className="sr-only">
                {support === 'artifact' ? '产物预览' : '任务队列'}
              </DialogTitle>
              <DialogDescription className="sr-only">本地示例的辅助工作面</DialogDescription>
              {supportContent}
            </DialogContent>
          </Dialog>
        )}
      </DashboardPanel>
    </DashboardGroup>
  );
}
