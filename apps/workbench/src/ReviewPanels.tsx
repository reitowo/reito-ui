import { useState } from 'react';
import { X } from 'lucide-react';
import {
  Button,
  Input,
  SelectInput,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@ringkits/ui/basic';
import { CodeBlock } from '@ringkits/ui/content';
import { resources, type LocalTask } from './data.js';

export function SettingsPreview({
  name,
  draft,
  onDraftChange,
  onApply,
  onClose,
}: {
  name: string;
  draft: string;
  onDraftChange: (value: string) => void;
  onApply: (value: string) => void;
  onClose: () => void;
}) {
  const [version, setVersion] = useState('current');
  const initial = version === 'before';
  const code = initial
    ? 'export const workspace = { name: "个人工作区" };'
    : 'export const workspace = { name: ' + JSON.stringify(name) + ', density: "compact" };';
  return (
    <section className="grid min-w-0 gap-3" aria-label="工作区设置预览">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">WorkspaceSettings.tsx</h3>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="关闭产物WorkspaceSettings.tsx"
          onClick={onClose}
        >
          <X />
        </Button>
      </div>
      <SelectInput
        value={version}
        onValueChange={setVersion}
        aria-label="预览版本"
        options={[
          { value: 'current', label: '当前草稿' },
          { value: 'before', label: '初始版本' },
        ]}
      />
      <Tabs defaultValue="preview">
        <TabsList aria-label="工作区设置内容">
          <TabsTrigger value="preview">预览</TabsTrigger>
          <TabsTrigger value="source">代码</TabsTrigger>
        </TabsList>
        <TabsContent value="preview">
          {initial ? (
            <p className="text-sm">初始名称：个人工作区</p>
          ) : (
            <form
              className="grid gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (draft.trim()) onApply(draft.trim());
              }}
            >
              <label htmlFor="preview-name" className="text-sm">
                预览名称
              </label>
              <Input
                id="preview-name"
                value={draft}
                onChange={(event) => onDraftChange(event.target.value)}
                required
                pattern=".*\S.*"
              />
              <Button type="submit" size="sm" className="justify-self-start">
                应用预览名称
              </Button>
            </form>
          )}
        </TabsContent>
        <TabsContent value="source">
          <CodeBlock filename="WorkspaceSettings.tsx" language="typescript" code={code} />
        </TabsContent>
      </Tabs>
    </section>
  );
}

const statusNames: Record<LocalTask['status'], string> = {
  queued: '排队中',
  running: '运行中',
  paused: '已暂停',
  cancelled: '已取消',
};

export function QueuedRequests({
  tasks,
  onChange,
  onClose,
}: {
  tasks: LocalTask[];
  onChange: (id: string, status: LocalTask['status']) => void;
  onClose: () => void;
}) {
  return (
    <section>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">本地任务</h3>
        <Button size="icon-sm" variant="ghost" aria-label="关闭任务队列" onClick={onClose}>
          <X />
        </Button>
      </div>
      <ul className="divide-y">
        {tasks.map((task) => (
          <li key={task.id} className="grid gap-1 py-2">
            <span className="break-words text-sm">{task.title}</span>
            <span className="text-xs text-muted-foreground">
              {statusNames[task.status]}
              {task.description && ' · ' + task.description}
            </span>
            <div className="flex flex-wrap gap-1">
              {task.status === 'running' && (
                <Button
                  size="xs"
                  variant="ghost"
                  aria-label={'暂停任务：' + task.title}
                  onClick={() => onChange(task.id, 'paused')}
                >
                  暂停
                </Button>
              )}
              {task.status === 'paused' && (
                <Button
                  size="xs"
                  variant="ghost"
                  aria-label={'继续任务：' + task.title}
                  onClick={() => onChange(task.id, 'running')}
                >
                  继续
                </Button>
              )}
              {task.status === 'cancelled' ? (
                <Button
                  size="xs"
                  variant="ghost"
                  aria-label={'重试任务：' + task.title}
                  onClick={() => onChange(task.id, 'queued')}
                >
                  重试
                </Button>
              ) : (
                <Button
                  size="xs"
                  variant="ghost"
                  aria-label={'取消任务：' + task.title}
                  onClick={() => onChange(task.id, 'cancelled')}
                >
                  取消
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ReviewFiles({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const files = resources.filter((file) =>
    [file.name, file.kind, file.description]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <section aria-label="示例文件" className="grid min-w-0 gap-2">
      <Input
        aria-label="搜索示例文件"
        placeholder="搜索文件…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ul className="grid gap-1">
        {files.map((file) => (
          <li key={file.id}>
            <Button
              aria-label={'选择 ' + file.name}
              aria-pressed={selected === file.id}
              variant={selected === file.id ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => onSelect(file.id)}
            >
              {file.name}
            </Button>
          </li>
        ))}
      </ul>
      {!files.length && <p className="text-sm text-muted-foreground">没有匹配的资源</p>}
    </section>
  );
}
