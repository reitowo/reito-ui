import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { MinusSignIcon, PlusSignIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { sampleData } from './sample-data.mjs';

const menuItems = [{ label: '复制名称' }, { label: '加入收藏' }, { label: '稍后查看' }];
const large = new Set([
  'agent-schedules',
  'agent-thread',
  'files',
  'settings-preferences',
  'app-shell',
  'task-board',
  'flow-builder',
  'app-directory',
  'pricing-plans',
  'data-table',
]);
const overlay = new Set([
  'dialog',
  'popover',
  'context-menu',
  'dropdown-menu',
  'tooltip',
  'hover-card',
  'date-picker',
  'date-range-picker',
  'select',
  'combobox',
  'color-picker',
  'time-picker',
  'model-picker',
  'filter-menu',
  'profile-menu',
  'toaster',
  'command-menu',
  'tree-view',
]);

function Example({ slug, Component, parts }) {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const anchor = useRef(null);
  const label = '组件评审';
  const action = (
    <Button ref={anchor} onClick={() => setOpen(true)}>
      打开{slug === 'dialog' ? '对话框' : '详情'}
    </Button>
  );
  switch (slug) {
    case 'button':
      return (
        <div className="example-row">
          <Component onClick={() => setCount((n) => n + 1)}>保存更改</Component>
          <Component
            variant="secondary"
            size="sm"
            icon={<HugeiconsIcon icon={PlusSignIcon} />}
            onClick={() => setOpen(!open)}
          >
            {open ? '已添加' : '添加项目'}
          </Component>
          <Component
            variant="ghost"
            onClick={() => {
              setCount(0);
              setOpen(false);
            }}
          >
            重置
          </Component>
          <Component disabled>不可用</Component>
          <output aria-live="polite">已保存 {count} 次</output>
        </div>
      );
    case 'icon-button':
      return (
        <div className="example-row">
          <Component
            icon={MinusSignIcon}
            label="减少数量"
            variant="secondary"
            disabled={count === 0}
            onClick={() => setCount((n) => n - 1)}
          />
          <output aria-label="数量" aria-live="polite">
            {count}
          </output>
          <Component
            icon={PlusSignIcon}
            label="增加数量"
            variant="secondary"
            onClick={() => setCount((n) => n + 1)}
          />
        </div>
      );
    case 'avatar':
      return (
        <div className="example-row">
          <Component name="Lin Yan" />
          <Component name="Mei Chen" size="lg" />
        </div>
      );
    case 'badge':
      return (
        <div className="example-row">
          <Component>草稿</Component>
          <Component tone="info" dot>
            评审中
          </Component>
          <Component tone="success">已确认</Component>
        </div>
      );
    case 'card':
      return (
        <Component>
          <parts.CardHeader title={label} />
          <parts.CardContent>查看交互状态和本轮备注。</parts.CardContent>
        </Component>
      );
    case 'dialog':
      return (
        <>
          {action}
          <Component
            open={open}
            onClose={() => setOpen(false)}
            title="确认归档"
            description="这条备注会归入已处理记录。"
            footer={<Button onClick={() => setOpen(false)}>确认</Button>}
          >
            按钮 · 键盘操作
          </Component>
        </>
      );
    case 'popover':
      return (
        <>
          {action}
          <Component anchor={anchor} open={open} onClose={() => setOpen(false)} title="评审详情">
            两条备注待处理。
          </Component>
        </>
      );
    case 'dropdown-menu':
      return (
        <Component
          items={menuItems}
          trigger={({ toggle, triggerProps }) => (
            <Button {...triggerProps} onClick={toggle}>
              更多操作
            </Button>
          )}
        />
      );
    case 'context-menu':
      return (
        <Component items={menuItems}>
          <Button variant="secondary">在此点击右键</Button>
        </Component>
      );
    case 'hover-card':
    case 'tooltip':
      return (
        <Component content="打开本轮评审记录">
          <Button variant="secondary">评审记录</Button>
        </Component>
      );
    case 'form-field':
      return (
        <Component label="组件名称" hint="请输入公开目录中的名称">
          <TextField placeholder="图标按钮" />
        </Component>
      );
    case 'pagination':
      return <Component page={count + 1} pageCount={8} onPageChange={(n) => setCount(n - 1)} />;
    case 'separator':
      return (
        <div className="example-stack">
          <span>组件</span>
          <Component />
          <span>评审记录</span>
        </div>
      );
    case 'spinner':
      return (
        <div className="example-row">
          <Component />
          <span>正在加载</span>
        </div>
      );
    case 'skeleton':
      return (
        <div className="example-stack">
          <Component width="70%" height={16} />
          <Component width="45%" height={12} />
        </div>
      );
    case 'scroll-area':
      return (
        <Component style={{ height: '10rem' }}>
          {Array.from({ length: 16 }, (_, i) => (
            <p key={i}>评审记录 {i + 1}</p>
          ))}
        </Component>
      );
    case 'resizable':
      return (
        <Component style={{ height: '13rem' }}>
          <parts.ResizablePanel defaultSize={45}>组件目录</parts.ResizablePanel>
          <parts.ResizableHandle />
          <parts.ResizablePanel defaultSize={55}>评审记录</parts.ResizablePanel>
        </Component>
      );
    case 'toaster':
      return (
        <div className="example-stack">
          <Button onClick={() => parts.toast('评审已保存')}>显示通知</Button>
          <Component inline />
        </div>
      );
    case 'app-shell':
      return (
        <Component>
          <h2>评审记录</h2>
          <p>选择左侧目录查看对应工作区。</p>
        </Component>
      );
    case 'stepper-form':
      return (
        <Component
          initialValues={{ name: '' }}
          steps={[
            {
              id: 'who',
              title: '名称',
              render: ({ values, setValues }) => (
                <TextField
                  label="名称"
                  value={values.name}
                  onChange={(e) => setValues({ name: e.target.value })}
                />
              ),
            },
            {
              id: 'confirm',
              title: '确认',
              render: ({ values }) => <p>组件名称 · {values.name || '未填写'}</p>,
            },
          ]}
        />
      );
    case 'task-board':
      return (
        <Component
          statuses={[
            { id: 'todo', label: '待评审', icon: '○' },
            { id: 'done', label: '已确认', icon: '✓' },
          ]}
          labels={[]}
          people={[]}
          tasks={[
            {
              id: 'one',
              key: 'UI-1',
              title: '核对焦点样式',
              status: 'todo',
              priority: 2,
              labels: [],
              created: '2026-12-05',
            },
            {
              id: 'two',
              key: 'UI-2',
              title: '确认中文输入',
              status: 'done',
              priority: 1,
              labels: [],
              created: '2026-12-04',
            },
          ]}
        />
      );
    default:
      return <Component {...sampleData[slug]} />;
  }
}

export function mount(slug, Component, parts) {
  const root = document.getElementById('preview');
  root.dataset.layout = large.has(slug) ? 'wide' : overlay.has(slug) ? 'overlay' : 'default';
  function applyTheme(scheme) {
    document.documentElement.dataset.theme = scheme;
    document.documentElement.classList.toggle('dark', scheme === 'dark');
    document.documentElement.style.colorScheme = scheme;
  }
  const hash = location.hash.slice(1);
  applyTheme(
    hash === 'light' || hash === 'dark'
      ? hash
      : matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light',
  );
  window.addEventListener('message', (event) => {
    const data = event.data;
    if (
      event.source === parent &&
      data?.type === 'ring-affect-theme' &&
      (data.scheme === 'light' || data.scheme === 'dark')
    )
      applyTheme(data.scheme);
  });
  const resize = new ResizeObserver(() =>
    parent.postMessage(
      { type: 'ring-affect-height', height: root.getBoundingClientRect().height },
      '*',
    ),
  );
  resize.observe(root);
  createRoot(root, {
    onUncaughtError(error) {
      console.error(error);
      root.dataset.error = 'true';
      root.textContent = 'AffectUI 示例载入失败。';
    },
  }).render(
    <div id="example">
      <Example slug={slug} Component={Component} parts={parts} />
    </div>,
  );
}
