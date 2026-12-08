# User

`User` 展示横排身份信息或纵向资料卡。`href` 让头像和身份文字成为资料链接，可设置 `target` 和 `rel`。每个宿主动作拥有独立的 Button 焦点与回调。

```tsx
import { User, type UserAction } from '@ringkits/ui/complex';

const actions: UserAction[] = [
  { id: 'message', label: '发送消息', icon: <Mail />, onSelect: openMessage },
  { id: 'more', label: '更多操作', icon: <More />, disabled: true, onSelect: openMenu },
];

<User
  name="Ring"
  description="组件系统维护者"
  fallback="R"
  status="在线"
  statusTone="success"
  actions={actions}
/>
```

## 头像、方向与文字

`avatarSrc` 使用基础 Avatar 的图片加载与 fallback 契约；`avatarAlt` 命名头像。没有图片时，字符串名称自动取前两个词的首字符；复合 ReactNode 名称使用通用用户图标。宿主可以通过 `fallback` 显式覆盖。

`avatar` 接收自定义头像，设置为 `false` 时只显示文字信息。

`orientation="horizontal | vertical"` 支持横向信息行与纵向资料卡布局。名称和辅助说明在行内省略显示并保留完整 `title`，`size="sm | default | lg"` 同步选择基础 Avatar 尺寸。

## 状态

`status` 必须包含可读文字，状态点只是辅助。`statusTone="neutral | success | warning | danger"` 使用共享语义色；不要只传空文字并依赖颜色表达在线、暂离或错误。

`statusPlacement="avatar"` 将状态点放在头像角落，文字仍可由读屏读取。默认状态显示在说明行。

## 动作与外观

每个 `UserAction` 使用稳定 `id`、可读 `label` 和宿主 `onSelect`，可独立 `disabled / loading`。`variant="plain | muted | outline"` 只控制共享语义表面。
