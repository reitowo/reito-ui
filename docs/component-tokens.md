# 共享规则与组件 token

`packages/tokens/src/tokens.json` 是唯一默认值来源。基础尺度经 `foundation`、`themes`、`density` 提供共享角色；新增 `components` 为具体组件提供默认别名。CSS 生成及 Provider 的颜色预设绑定保留 `var()` 引用，因此修改基础角色和选定色阶不再要求重新编译 CSS。数值 API 的 `tokenMetrics` 和容器查询断点仍是构建期值。

## 当前支持

| 组件组 | 组件 token |
| --- | --- |
| Button | height、padding-x、font-size、radius；primary / accent / outline / secondary / ghost / destructive 的 `bg-rest`、`bg-hover`、`bg-pressed`、`bg-disabled` 与前景色，以及 link-fg。height 是默认文字和图标按钮的尺寸锚点，显式 size 使用对应尺寸尺度；默认值和接口见 [Button](components/button.md) |
| Input | height、padding-x、font-size、radius；`bg-rest`、`bg-hover`、`bg-disabled`、`bg-readonly`、`border-rest`、`border-readonly`、`border-invalid`。Textarea 共用这组表面 token。使用 Input 组合的密码等字段自动继承 |
| Menu | item-height、item-line-height、item-padding-x、item-padding-y、font-size；popup-radius、popup-padding、popup-padding-x、popup-padding-y、item-radius、item-gap、icon-size、inset-padding-x、separator-inset、separator-margin-y；`item-bg-rest`、`item-bg-highlighted`、`item-fg-highlighted`、`item-bg-highlighted-destructive`、`item-fg-destructive`、`item-opacity-disabled`。DropdownMenu、ContextMenu、Menubar、Select、Combobox 的弹层与条目共享此组。弹层打开和关闭使用 `--rui-motion-duration`、`--rui-motion-easing` 与 `--rui-motion-popup-scale` |
| Card | padding-x、padding-y、text-gap、radius；标题、内容、脚注使用同组内距；radius 引用 `density.*.card-radius`，默认绑定 radius-surface（8px） |
| ScrollArea | padding-x、padding-y；仅 inset 变体的固定滚动边缘，默认引用 compact-surface-padding-x 和 space-1 |
| Page | padding-x、padding-y、gap；页面边缘与页头到内容区的距离 |
| Panel | header / body / footer 各自的 padding-x、padding-y；flush 内容区不重复添加内距 |
| Table | cell-padding-x、cell-padding-y、header-padding-x；表头与数据单元格可分别微调 |

其他组件消费共享语义角色。0.6 候选的默认对齐、文字角色和单层内距见 [组合契约](composition.md)。

## 使用方式

```tsx
import { RingThemeProvider, Button } from '@ringkits/ui/basic';
import type { ThemeTokenOverrides } from '@ringkits/ui/basic';

const tokens: ThemeTokenOverrides = {
  components: {
    button: { height: 'var(--rui-control-height-lg)' },
    menu: { 'item-height': 'var(--rui-control-height-lg)' },
    card: {
      'padding-x': 'var(--rui-compact-surface-padding-x)',
      'padding-y': 'var(--rui-compact-surface-padding-y)',
    },
  },
};

<RingThemeProvider tokens={tokens}>
  <Button>跟随共享尺寸</Button>
</RingThemeProvider>;
```

`tokens` 是受类型检查的声明式配置，更新 props 会即时生效，不重新挂载子组件。省略的键继承父级设置；局部配置按组件和 token 键合并，不替换整个组件配置。用一个局部 Provider 包住单个组件即可限制调整范围。优先级为默认引用 → 父级配置 → 本级配置。`root` 将配置应用到文档根，局部 Provider 和 Base UI Portal 使用最近的 React 主题配置。

生成变量以 `--rui-component-<组件>-<角色>` 命名。既有共享角色保留；消费工程优先通过 Provider 的 `tokens` 微调，避免页面选择器覆盖。CSS 自定义属性在声明处求值，局部基础值不能靠继承已计算的别名传播；Provider 会在自己的作用域和弹层重新绑定引用。带 `color` 的按钮会在自身重绑 primary / accent 状态 token，这样局部配色不会停在祖先已经算出的颜色上。

菜单默认高度引用 `control-height`，上下内距按 `(目标高度 - 行高) / 2` 推导，并限制为非负值。菜单使用自己的 16px 行高：当前 compact 为 32px / 16px / 8px，comfortable 为 36px / 16px / 10px，dense 为 24px / 16px / 4px。按钮使用独立 action 高度；需要一起调整时，分别覆盖 Button.height 和 Menu.item-height，输入框不会跟随这些组件覆盖改变。菜单行高单独覆盖 `components.menu['item-line-height']`。

弹层左右内距由 `popup-padding-x` 控制，默认为 0；菜单项保留自己的文字内距。上下内距由 `popup-padding-y` 继承 `popup-padding`（4px），分隔线横向铺到内边缘。`popup-radius` 与 `item-radius` 分别控制弹层和高亮条目的圆角。`item-padding-x` 引用 `density.*.popup-item-padding-x`（8 / 10 / 6px），`inset-padding-x` 以 `$extensions.ring.css` 推导为 `item-padding-x + icon-size + item-gap`，供 inset 条目与勾选指示器列共用。它是单行目标，不给多行条目设置固定高度。特殊内距可以覆盖 `components.menu['item-padding-y']`，但使用方需要检查实际高度。

计算表达式写在 `$extensions.ring.css` 中，它是本项目的扩展，不是 DTCG 标准表达式。允许 `calc()` 和 `color-mix()`。`$value` 保留可解析的回退值；CSS 使用实时表达式。生成器检查普通引用与表达式引用的缺失目标和循环依赖。该检查不能验证消费工程运行时传入的任意 CSS 字符串。

动效 token 在 `foundation`：`--rui-motion-duration`（150ms）、`--rui-motion-duration-lg`（300ms）、`--rui-motion-easing`、`--rui-motion-easing-lg`、`--rui-motion-popup-scale`（0.96）、`--rui-motion-press-distance`（1px）。系统请求减少动效时，两个时长变为 0ms，弹层缩放变为 1。菜单外壳内距仍是 4px，高密条目行高仍跟 `control-height-sm`。

在[主题文档](/docs/theming)查看“共享尺寸与组件微调”，或在 Storybook 的 RingThemeProvider 下选择同名示例。两处使用同一个交互示例。


## 页面、面板与表格区域

`components.page.padding-x/padding-y/gap` 管理页面外边缘和区域间隔。`components.panel.header-padding-x/y`、`body-padding-x/y`、`footer-padding-x/y` 分别管理三个 slot；`flush` 内容直接容纳表格或列表，避免双层内距。`components.table.cell-padding-x/y` 与 `header-padding-x` 管理数据行和表头。它们默认引用既有密度变量，连续密度和独立间距尺度仍生效；局部覆盖只影响相应组件。
