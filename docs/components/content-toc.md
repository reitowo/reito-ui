# ContentToc 文档目录

`ContentToc` 把层级目录与一个独立滚动的正文工作面组合起来。目录复用 `Tree` 的方向键、展开和选择语义；正文复用 `WorkspaceLayout` 的宽窄布局、目录显隐和单一滚动归属。组件只保存或接收章节 ID，不读取路由，也不解析 Markdown。

```tsx
import { useState } from 'react';
import {
  ContentToc,
  type ContentTocSection,
} from '@ringkits/ui/complex';

const sections: ContentTocSection[] = [
  {
    id: 'overview',
    title: '概览',
    description: '目标与边界',
    content: <p>正文由宿主渲染。</p>,
  },
  {
    id: 'usage',
    title: '使用方式',
    children: [
      { id: 'routing', title: '路由同步', content: <p>保存稳定章节 ID。</p> },
    ],
  },
];

export function Guide() {
  const [current, setCurrent] = useState('overview');

  return (
    <ContentToc
      className="h-full"
      sections={sections}
      value={current}
      onValueChange={(id, meta) => {
        setCurrent(id);
        if (meta.reason === 'navigation') history.replaceState(null, '', `#${id}`);
      }}
      title="组件指南"
      navigationTitle="目录"
      contentTitle="正文"
    />
  );
}
```

`value / onValueChange` 用于与 URL、标签页或宿主文档状态同步。目录选择发出 `reason: 'navigation'`，用户滚动跨过章节边界发出 `reason: 'scroll'`；宿主可据此决定是否写入浏览器历史。

`layoutMode="auto"` 按组件容器切换宽窄布局；`wide` 同时显示目录和正文，`narrow` 只显示当前面板。需要保存目录显隐和窄布局当前面板时，向 `layoutView / onLayoutViewChange` 传入宿主状态，或组合 `useWorkspaceLayoutState`。`scrollBehavior` 支持 `auto / smooth`。
