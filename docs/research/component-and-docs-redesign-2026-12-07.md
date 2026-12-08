# Ring UI 组件与文档整治提案

2026-12-07 · 供评审 · 适用于下一次破坏性发布

## 要解决的事

一个第一次使用 Ring UI 的人，应当能找到 Button，试出它与 Toggle 的区别，复制眼前这个示例，在自己的 React 19 项目里跑起来，再查到所用部件的属性。现在这条路径经过包分层、Storybook、Markdown、API 提取器和本地评审工具，每一处对“一个组件”的理解都略有不同。

本次以当前工作树为基线。目录索引包含 **97 个家族**，按包层计为 63、32、2，示例索引有 **1,216 个 Storybook 条目**。本地 registry 列出 113 项，覆盖 97 个家族，另含依赖项。评审存储读取到 145 条未标处理的备注，其中 131 条归到现有家族，14 条属于历史项。浏览器圈选另行对账。这些数字用途不同。[当前目录](../../apps/lab/src/catalog-manifest.json) · [目录生成器](../../scripts/build-catalog.mjs) · [registry 检查](../../scripts/check-registry.mjs) · [评审存储](../../apps/lab/site/review-store.ts)

| 现在如何产生问题 | 整治后的责任归属 |
| --- | --- |
| Sidebar 先按包层切，再按用途切。Button 在 basic 中，按钮却排在第六组。输入分类以验证码展示开头。 | 编辑维护一份按用途排序的目录，侧栏、目录页、搜索与上下页共用。包依赖层留在工程内部。[目录](../../packages/ui/src/component-groups.json) · [侧栏数据](../../apps/lab/src/site/docs-data.ts) |
| 生成器靠标题匹配 Story 家族，把命名导出全部写成示例，主预览另选。Settings 的三个故事分别在挂载时打开同一个对话框。 | 家族显式选公开示例，Storybook 引用同一份示例源码，另收测试状态。[生成器](../../scripts/build-catalog.mjs) · [设置故事](../../apps/storybook/stories/complex/SettingsSection.stories.tsx) · [对话框初态](../../apps/storybook/stories/complex/settings-dialog-example.tsx) |
| 主预览切换本地源码。下方形似的源码按钮打开仓库。API 把 ReactNode 或 ref 展开，Settings 的部件藏在选单里。 | 所有公开示例共用预览控件与代码源，所有公开部件有可直达的 API 小节。[主预览](../../apps/lab/src/site/ComponentPreview.tsx) · [分节示例](../../apps/lab/src/site/ComponentExamples.tsx) · [API 渲染](../../apps/lab/src/site/ComponentApi.tsx) |
| 包的 exports 已没有 native 入口，复用指南还在教人从该入口导入。registry 另有手工依赖清单。 | 用编译后的发布包和实际 registry 安装验证文档代码，同次交付删除过期入口和说明。[包定义](../../packages/ui/package.json) · [旧指南](../reuse-guide.md) · [registry 生成](../../scripts/build-registry.mjs) |

## 三个参考库各自定义了什么

| 参考 | 如何界定组件 | 如何教人使用 | Ring UI 采用的做法 |
| --- | --- | --- | --- |
| Base UI | Collapsible 的开合状态由 Root 管理，Trigger 和 Panel 各有语义、状态及可组合接口。Button 的语义还决定了什么时候应使用真正的链接。 | 在同一页连接可运行示例、Anatomy、按部件的 API、状态和数据属性。组合手册说明事件及 ref 怎样传递。 | 用角色、状态所有者、键盘和焦点行为划边界。用 TypeScript 和交互用例验证承诺给用户的扩展点。[Collapsible](https://base-ui.com/react/components/collapsible) · [Button](https://base-ui.com/react/components/button) · [Composition](https://base-ui.com/react/handbook/composition) |
| AffectUI | Code Block 是可独立采用的组件。Settings / Preferences 是整屏，含偏好值和保存回调。官网分别索引 Components、Blocks 和 Screens。 | 条目说明适用场景、使用方式、公开参数、键盘/响应式行为及安装方式。Code Block 还说明复制得到的原文。 | 公开一个条目前先说明它交付什么。组件给真实可操作的例子，整屏放范例，按家族安装。屏幕和其中一个控件的对照关系明确标为“整屏参考”。[目录](https://www.affectui.com/docs) · [Code Block](https://www.affectui.com/components/code-block) · [Settings / Preferences](https://www.affectui.com/screens/settings-preferences) · [安装](https://www.affectui.com/docs/installation) |
| PrimeVue | 按 Button、Form、Data、Panel、Overlay 等任务组织。DatePicker 一页容纳范围、时间和内联日历。SplitButton 自己成页。 | Panel 按基础、可折叠、受控等用法展开，另有 API、键盘说明和页内导航。每节能直接定位。 | 按用途找家族，按行为变化写章节。拆分操作按 Ring 已定边界归入 ButtonGroup，保留 PrimeVue 独立组件作功能对照。[Button](https://primevue.dev/button/) · [SplitButton](https://primevue.dev/splitbutton/) · [Panel](https://primevue.dev/panel/) · [DatePicker](https://primevue.dev/datepicker/) |

同一个名字也可能交付不同东西。Ring Collapsible 对 Base UI 是同类原语，对 PrimeVue Panel 是容器内含的折叠能力，对 AffectUI Tool Call Card 则只是一个业务场景用到折叠。Ring SettingsSection 对 AffectUI 的偏好整屏属于组合参考，对 PrimeVue Fieldset 属于相近分组。评审表保存“同类 / 内含 / 场景参考 / 经核对未找到 / 待核对”及原始链接。未核对的空格保留未知。[Base UI Collapsible](https://base-ui.com/react/components/collapsible) · [PrimeVue Panel](https://primevue.dev/panel/) · [AffectUI Tool Call Card](https://www.affectui.com/components/tool-call-card) · [PrimeVue Fieldset](https://primevue.dev/fieldset/)

## 什么算一个 Ring 组件

| 出现在哪里 | 准入条件 | 例子 |
| --- | --- | --- |
| 组件家族，拥有一个文档 URL 和一个可安装项 | 能说清使用者要做什么、值或布局由谁控制、成功和失败如何表现。可在独立的消费应用中复用。纯布局件也可成立，但要有明确的布局职责。 | Button、Select、DataTable、SettingsSection |
| 部件或用法，位于家族页内 | 部件依赖家族上下文，或差异只涉及布局、样式、数据来源、同一工作流的模式。独立深链定位到节。 | Collapsible.Trigger、SettingsSection.Row、ButtonGroup 的拆分模式、Combobox 的远程多选 |
| 组合范例，位于配方或工作台 | 价值在多件协作与完整场景。宿主决定业务数据、路由、保存和错误处理。 | 偏好设置页、Dashboard、带操作的列表行 |
| 开发指南或工具 | 提供宿主布局、提供器、命令式调用、样式或安装能力。可有正式代码入口和测试。 | 布局与排版、OverlayProvider、主题与密度、registry 配置 |

两个控件外观相似时，看交互能否互换。Button 执行动作，Toggle 保留按下状态，Switch 表示设置开关。Select 选择已有值，Combobox 还要处理输入、组合输入法和筛选，Listbox 持续显示列表。三者应分别可发现。InputOTP 填写验证码，OneTimeCode 展示、隐藏或复制宿主给出的验证码，应去不同分类。[Base UI Select](https://base-ui.com/react/components/select) · [Base UI Combobox](https://base-ui.com/react/components/combobox) · [Ring 的验证码展示](../../packages/ui/src/basic/one-time-code.tsx)

每个家族只有一个稳定 ID。普通控件直接导入，如 `import { Button } from '@ringkits/ui/button'`。多部件家族使用同一名字空间，如 `Collapsible.Root / Trigger / Panel`。导航型 Button 渲染真实链接，Enter、打开新标签及可访问角色遵循链接语义。切换型控件保留各自的 pressed、checked 或 selected 语义。以上为拟议新接口。

### 定义由谁维护

| 内容 | 唯一维护位置和消费方式 |
| --- | --- |
| 身份与发现 | 将现有 `component-groups.json` 演进成家族清单。类别和浏览顺序在这里编排，每项目指向公开入口、公开部件、主示例、分节示例及可选指南。复用现有生成器输出目录、侧栏、链接、机器索引与 registry 入口。删除从 Story 标题推断身份的分支。 |
| 类型与语义 | 导出和类型读取实际发布入口。默认值从实现或可校验的显式声明取得。作者补写状态所有权、复合值、键盘、焦点、可见部件和宿主责任。条件必填按模式展示。公开类型在消费端编译，交互承诺在浏览器验证。 |
| 用法与源码 | 每个公开示例指向可运行的 TSX 文件，预览执行该文件，源码面板和复制读该文件，Storybook 引用该文件。测试故事可单独存在于 Storybook。禁止从编译后的函数文本还原示例。 |
| 参考与评审 | 既有 `additional/catalog.json` 保留关系、链接和本地参考元信息，按家族和用法关联。去掉与公开清单重复维护的导航事实。本地备注继续使用现有持久化存储与唯一事件 ID。 |

以下是 Collapsible 的拟议定义样例，字段展示需要作出的编辑决定。分类顺序由目录维护，类型签名读取公开导出，默认开、默认关、禁用和多实例继续在 Storybook 测试。

```yaml
id: collapsible
title: 折叠面板
source: packages/ui/src/primitives/collapsible.tsx
export: Collapsible
parts: [Root, Trigger, Panel]
docs:
  primary: file-list
  examples: [controlled, row-trigger]
```

从这个 ID 推出 `@ringkits/ui/collapsible` 和规范文档 URL，按 ID 关联本地跨库参考。每个示例 ID 指向唯一源文件。例如 `file-list` 的触发器、内容及导入都从同一个文件读取。它在页首出现后，分节中就从 `controlled` 开始。组件行为契约另写清 Root 的 `open/defaultOpen/onOpenChange`、Trigger 的 `aria-expanded`、键盘触发和 Panel 的挂载策略。只把实际支持的公开项列入 API。

## 一页文档应该交付什么

1. **找得到。** 顶部保留组件、工作台等站点入口。组件目录按下表用途排序，第一组第一项就是 Button。搜索同时匹配中文、公开名和常见用途。指南按“开始使用 / 指南 / 配方”分节。概览链接、分类行、叶子各有一致的图标槽与对齐线。计数如有筛选价值只占数字宽度。开发资源收纳 llms.txt。
2. **试得出。** 标题后是一个立即可操作的主例。主例在本页只出现一次。用法节按使用者的问题命名，如“由外部控制展开”，每节教一种新行为。代码、对照、状态反馈和错误说明出现在对应操作旁边。删除装饰性副标题、Story 清单和内部验收链接。保留错误原因、单位、重要后果与可访问名称。[项目文案规则](../../AGENTS.md)
3. **拿得走。** 同一个预览控件覆盖主例、分节与本地 Ring 对照。只用一个位置的“示例 / 代码”切换。源码在卡内展开，复制拿到当前文件的完整文本。仅可重放的示例显示“重置示例”，只重置本例。工具按钮提供可访问名称与悬停提示。宽度检查属于布局示例或评审工具。入口显示所选安装方式对应的 import。
4. **查得准。** 先给用法，再按公开部件直接列出 API 并生成锚点。属性、事件、具名内容插入点、数据属性、CSS 变量、公共方法按实际存在展示。Input 展示原生输入继承关系与自身差异。移除无有效语义的 children 并让类型和运行时一致。保留 ReactNode、Ref 和具名业务类型，可选展开业务类型。回调保留完整有用签名。默认值、类型用共享高亮，描述自然换行，窄屏在表格内横向滚动。
5. **读得顺。** 桌面和窄屏都用底部居中的章节胶囊，显示当前章和进度，展开后列出可跳转章节。收起后将焦点还给入口。长页右下返回顶部。移除重复的常驻右目录，把宽度还给示例和表格。文档正文只有一个纵向滚动宿主，锚点、进度、返回顶部共用。代码、表格和大型画布可以局部滚动。
6. **评得上。** 本机打开“评审”即可在当前家族/示例就地对照和批注，刷新后可继续。Ring、AffectUI、Base UI、Nuxt UI、PrimeReact、PrimeVue 用 tabs 共用一个展示区，API 与示例可切换。来源、示例和章节随备注保存。全库历史归档只在评审总览出现，公开构建排除私有缓存、备注和本地接口。

### 三张样板页的成品形态

| 样板页 | 首屏及后续章节 | 点击或复制后应发生什么 |
| --- | --- | --- |
| ButtonGroup | 首屏演示相邻操作。随后是纵向排列、主动作与下拉菜单。页面能从 Button 的“组合多个动作”直达。 | 点击“保存”只提交一次。点击箭头只开菜单，Esc 后焦点回箭头。源码和安装都叫 ButtonGroup。当前已有 `mode="split"`，工作重心在收准入口及文档。[现有实现](../../packages/ui/src/primitives/button-group.tsx) |
| Collapsible | 一个文件列表作为主例。随后展示外部受控开合，以及整行作为触发器。部件结构与 API 可直达。 | 鼠标、Enter、Space 都能完成开合。示例内切代码能看到刚才的那套 JSX，复制后在空项目可运行。连续切换两个实例，各自保留自己的状态。 |
| SettingsSection | 一个真能开关的“桌面通知”设置行。再展示行标签关联、窄容器、分区操作。完整偏好页和保存流程去配方。 | 初载、刷新、直达章节均为零个打开的对话框。主动打开弹窗后 Esc 只关闭该实例并归还焦点。失败和重试只在主动进入该用例后发生。 |

Input 是这三页的共同回归对照，专门查代码字体、API 表、错误态、滚动和密度，适合作为最短的消费端冒烟用例。

### 预览与视觉的共用规则

| 范围 | 实现方向与现场验收 |
| --- | --- |
| 预览加载与弹层 | 轻示例随该组件页模块准备，代表例优先呈现。编辑器、图表等重模块按需预取，保留同主题且尺寸稳定的预览面，加载失败可就地重试。确需整页环境的示例使用受限的独立宿主，并同步主题。普通弹窗由用户触发。快速轮滚、拖动滚动条和目录直跳都要检查。 |
| 页面高度 | 用 SettingsSection 复现“关闭弹窗后页末一整屏空白”。记录文档根、正文滚动容器和预览的高度及焦点变化。逐一查明的归属修复。整页锁在视口的布局中，滚动正文不应移动 window。最后一节能读完，浮层不会盖住最后一个控件。将这个故障与预览加载白屏分开验收。 |
| 代码与表格 | 统一使用已有 `foundation.font-code` 系统等宽栈，移除文档覆盖成正文 Inter 的配置。行号和代码各占一列，首字符有完整位置。高亮对准 TSX、类型和默认值，复制结果逐字匹配文件。表格先保列名、类型和默认值完整，超宽由局部滚动接管。[代码字体 token](../../packages/tokens/src/source/foundation/typography.json) · [文档覆盖](../../packages/tokens/src/source/components/documentation.json) · [行号布局](../../packages/ui/src/content/code-block.css) |
| 轻立体外观 | 用同一光向和少量明暗区分凸起、凹入和浮起。普通输入浅凹，菜单与菜单行使用同一材质，动作按钮轻微抬起。错误由清晰边线和必要错误文字表达。暗色 Switch 槽有可辨轮廓，滑块用位置加明度表达。Toggle 的按下态与键盘焦点各自可辨。移除极简选项。 |
| 内外间距与圆角 | 选项之间有间隙，滚动区右端为勾选、轨道及边缘留出独立空间。自绘轨道去掉上下箭头，保留滚轮、拖动及键盘，系统强制颜色模式仍可用。相邻圆弧用同一圆心关系，内半径约等于外半径减实际间距及边框，最小为零。相连的按钮只圆外缘。核对 Listbox、Cascader、嵌套菜单与分体按钮。 |
| 密度与主题 | 保持连续密度。文档主题面板用紧凑的数值控件，支持横拖细调、直接输入百分比及键盘小步，旧的大滑块退出。开发默认紧凑，密度只影响布局。浅色、暗色在两端及一个中间值（如 0.63）检查焦点、对比、行距与圆角。 |

## 97 项逐家族去向

下列十组按侧栏目标顺序排列，组内从常用能力向专用能力排列。“专项”表示要按该行的领域用例验收后才能纳入发布。共 **79 项常规评审、12 项专项评审、6 项退出独立组件目录**。91 是全数通过时的目录上限，每项都保留自己的采纳决定。旧 ID 仅在本迁移清单中用来对账。

### 1　动作与命令

| 当前 ID | 目标 | 家族边界或验收重点 |
| --- | --- | --- |
| `button` | Button | 默认动作、图标、加载、真链接。类型允许的状态样式回调必须实际收到状态。 |
| `button-group` | ButtonGroup | 横排、竖排、拆分主操作与菜单，共用一个组件。 |
| `toggle` | Toggle | 单个可持续按下的动作。暗色也能分辨按下、普通与禁用。 |
| `toggle-group` | ToggleGroup | 协调一组按下状态，覆盖单选、多选与分段外观。 |
| `toolbar` | Toolbar | 组织操作、分组与键盘移动。 |
| `command` | CommandMenu，改为 `command-menu` | 按命令检索、选择和执行，归入动作组。 |

### 2　表单与输入

| 当前 ID | 目标 | 家族边界或验收重点 |
| --- | --- | --- |
| `input` | Input | 单行输入、只读、无效、禁用、原生表单。 |
| `textarea` | Textarea | 多行输入、换行、调整高度。 |
| `field` | Field | 标签、描述、错误与控件关联。标签为部件。 |
| `input-group` | InputGroup | 前后附加内容或操作围绕同一个输入。 |
| `password-input` | PasswordInput | 密码显隐、宿主校验、强度规则和自动填充。 |
| `number-field` | NumberField | 可编辑数值、空值、步进和格式。 |
| `input-mask` | InputMask | 原始与显示值、粘贴、光标与输入法。 |
| `input-tags` | InputTags | 创建、编辑和删除标签，处理分隔与重复。 |
| `input-otp` | InputOTP | 填写验证码、粘贴、自动填充及完成事件。 |
| `file-upload` | FileUpload | 选择、校验、宿主上传、进度与重试。 |
| `form` | Form | 跨字段校验、提交和异步状态，由宿主执行保存。 |

### 3　选择与调节

| 当前 ID | 目标 | 家族边界或验收重点 |
| --- | --- | --- |
| `checkbox` | Checkbox | 勾选、半选、表单值。 |
| `radio-group` | RadioGroup | 一组互斥选项、方向键与必填。 |
| `switch` | Switch | 二态设置，即时结果、槽与滑块的可读性。 |
| `select` | Select | 在已有选项中选择，触发器与弹层有独立职责。 |
| `combobox` | Combobox | 可输入搜索，本地/远端、单选/多选、IME 与请求顺序。 |
| `listbox` | Listbox | 常驻选择、范围选择、虚拟化、选项间隙。 |
| `date-picker` | DatePicker | 日期、时间、日期时间、范围与内联。各模式明确值类型。 |
| `color-picker` | ColorPicker | 色值文本、色板、透明度、键盘及内外圆角。 |
| `slider` | Slider | 线性位置调节，覆盖精度、键盘和范围。 |
| `rating` | Rating | 有等级语义的评价、半级与只读展示。 |
| `knob` | Knob · 专项 | 以角度调值，验收拖动跨界、键盘和可读数值。 |
| `tree-select` | TreeSelect | 在层级数据中选值、展开、缩进与焦点。 |
| `cascader` | Cascader | 逐级选路径、跨列导航与嵌套边距。 |
| `transfer` | Transfer | 在两个集合之间移动，支持键盘与受控结果。 |

### 4　导航与菜单

| 当前 ID | 目标 | 家族边界或验收重点 |
| --- | --- | --- |
| `breadcrumb` | Breadcrumb | 页面位置和祖先链接。 |
| `tabs` | Tabs | 在一组面板间切换，定义活动项与焦点。 |
| `navigation-menu` | NavigationMenu | 站点层级链接与导航弹层。 |
| `dropdown-menu` | DropdownMenu | 由触发器展开的一组操作。 |
| `context-menu` | ContextMenu | 右键及键盘上下文菜单，定位到调用对象。 |
| `menubar` | Menubar | 常驻菜单栏与横向键盘导航。 |
| `sidebar` | Sidebar | 侧栏的头、内容、尾、收起及窄屏呈现。 |
| `pagination` | Pagination | 分页、首尾边界及受控页码。 |
| `stepper` | Stepper | 多步流程的当前位置与允许跳转的步骤。 |
| `content-toc` | ContentToc | 章节、锚点和阅读位置。文档底部目录由此能力构成。 |
| `scroll-top` | ScrollTop | 返回指定容器顶部，并妥善恢复键盘焦点。 |

### 5　布局与展开

| 当前 ID | 目标 | 家族边界或验收重点 |
| --- | --- | --- |
| `card` | Card | 组合标题、正文、页脚和操作的内容容器。 |
| `collapsible` | Collapsible | 一个触发器与一块可展开内容。 |
| `accordion` | Accordion | 协调多个展开项，含单开和多开。 |
| `separator` | Separator | 可见或语义分隔，横竖方向。 |
| `scroll-area` | ScrollArea | 有界滚动、滚动轨与键盘可达。 |
| `splitter` | Splitter | 可调整的相邻区域及键盘调整手柄。 |
| `aspect-ratio` | AspectRatio | 在可用宽度中约束内容比例。 |
| `settings-section` | SettingsSection | 分区、设置行、标签、控件和分区操作。保存归宿主。 |
| `workspace` | Workspace | 导航、主区、检查器的响应式布局、尺寸持久化与滚动所有权。 |

### 6　浮层与确认

| 当前 ID | 目标 | 家族边界或验收重点 |
| --- | --- | --- |
| `dialog` | Dialog | 模态/适用的非模态对话、焦点回归与关闭。 |
| `alert-dialog` | AlertDialog | 需要明确回应的重要决定、初始焦点和取消。 |
| `drawer` | Drawer | 从边缘打开的面板，处理窄屏、遮罩与焦点。 |
| `popover` | Popover | 锚定的交互内容，点击或悬停，并提供键盘等价入口。 |
| `tooltip` | Tooltip | 控件的补充描述，支持焦点和指针触发。 |
| `confirm-popover` | ConfirmPopover | 锚定某个动作的就地确认，有清晰的取消路径。 |

### 7　反馈与状态

| 当前 ID | 目标 | 家族边界或验收重点 |
| --- | --- | --- |
| `alert` | Alert | 行内反馈与通栏公告，覆盖动作、关闭和播报策略。 |
| `toast` | Toast | 临时通知、操作、堆叠与回看。 |
| `badge` | Badge | 紧凑状态或有意义的计数，宽度随内容。 |
| `empty` | Empty | 任务确实无数据时说明原因或给出下一步。 |
| `skeleton` | Skeleton | 内容加载时的尺寸占位与 reduced motion。 |
| `spinner` | Spinner | 不确定进度的忙碌反馈与可访问名称。 |
| `progress` | Progress | 单项或分组任务进度、未知或确定进度。 |
| `meter` | Meter | 有范围的测量，包含多段构成、读数和边界值。 |

### 8　数据与集合

| 当前 ID | 目标 | 家族边界或验收重点 |
| --- | --- | --- |
| `data-table` | DataTable | 基础表格与数据模式。排序、筛选、编辑由相应用法承载。 |
| `tree` | Tree | 展开、勾选、异步加载、拖拽与键盘树导航。 |
| `tree-table` | TreeTable | 树形行加列关系和展开过渡，覆盖树表键盘语义。 |
| `order-list` | OrderList | 集合重排、键盘替代、受控顺序。 |
| `virtual-scroller` | VirtualScroller | 列表与网格模式，保留可见范围和定位能力。 |
| `chart` | Chart · 专项 | 标明 Recharts 底座，验证自定义数据、尺寸和可读替代。 |
| `timeline` | Timeline | 按顺序阅读离散事件、状态与时间文字。 |
| `activity-timeline` | SwimlaneTimeline · 专项，改为 `swimlane-timeline` | 在共用时间刻度上比较多条泳道、区间时长和重叠。 |
| `organization-chart` | OrganizationChart · 专项 | 组织层级与自定义节点，检查连接、展开和窄屏。 |
| `kanban` | Kanban · 专项 | 宿主提供列、卡与移动规则，拖动和键盘均可完成移动。 |
| `scheduler` | Scheduler · 专项 | 宿主事件、日历视图、时区/地区、移动和失败恢复。 |

### 9　内容与媒体

| 当前 ID | 目标 | 家族边界或验收重点 |
| --- | --- | --- |
| `avatar` | Avatar | 单人、回退、头像组与溢出数量。 |
| `user` | User | 头像、身份、状态和操作的紧凑组合，不同呈现方式共用一页。 |
| `kbd` | Kbd | 以可读顺序展示快捷键。 |
| `one-time-code` | OneTimeCode · 专项 | 展示已有验证码，明确锁定、过期、复制成功与失败。 |
| `code-block` | CodeBlock | 源码、真实高亮、行号、滚动和原文复制。 |
| `markdown-content` | MarkdownContent | 文档正文语义、链接、表格、围栏代码与渲染边界。 |
| `image-gallery` | ImageGallery | 缩略选择、放大和当前项，选中边缘完整可见。 |
| `carousel` | Carousel | 在有序项目间移动，覆盖键盘和运动偏好。 |
| `compare` | Compare | 对比任意两份内容，鼠标或键盘调节可见区域。 |

### 10　编辑与开发工具

| 当前 ID | 目标 | 家族边界或验收重点 |
| --- | --- | --- |
| `inline-edit` | InlineEdit | 在原位置显示/编辑/提交/取消，检查行内布局。 |
| `key-value-editor` | KeyValueEditor · 专项 | 添加、改键、重复键、删行和紧凑表单布局。 |
| `rich-text-editor` | RichTextEditor · 专项 | 明示 Tiptap 底座、文档值、工具栏、IME、编辑与只读。 |
| `diff-viewer` | DiffViewer · 专项 | 分栏与行内两种阅读方式，长行和大差异可用。 |
| `log-viewer` | LogViewer · 专项 | 大量日志、跟随末尾、暂停后保留阅读位置。 |
| `terminal-prompt` | TerminalPrompt · 专项 | 命令提交、历史、取消、中文输入和真实终端输出渲染。命令执行归宿主。 |

### 退出独立组件目录的六项

| 当前 ID | 去向 | 切换时保留的能力 |
| --- | --- | --- |
| `banner` | 并入 Alert 的通栏用法 | 现有 Banner 已组合 Alert。保留动作、关闭、受控开合和 live 策略，旧 Banner 导出移除。[实现](../../packages/ui/src/complex/banner.tsx) |
| `item` | 迁入“列表行”配方 | 组合媒体、正文、尾部动作。选择状态与键盘行为由该列表的真实控件负责。 |
| `section-label` | 迁入布局与排版指南 | 分组标题、语义标题级别和可选分隔，在实际列表中展示。 |
| `composition` | 迁入布局指南及 `@ringkits/ui/layout` | Page、Panel、Stack、Inline、Grid 和文字层级仍可复用，去掉笼统的 Composition 组件页。 |
| `dashboard` | 移为 Dashboard 配方 | 可复用的侧栏、断点抽屉、折叠、主区滚动归 Sidebar 与 Workspace。页脚分隔贯穿侧栏。完整工作台仍能运行。 |
| `overlay-provider` | 移为“命令式浮层”指南及 `@ringkits/ui/overlay` | 保留并发栈、返回值、关闭和卸载行为，并从 Dialog 等文档就近链接。 |

## 无兼容切换

- **发布口径。** 新 npm 入口为 `@ringkits/ui/<family>`，主题、样式及布局工具使用明确入口。切换时删除旧根聚合和 `/basic`、`/complex`、`/content` 公共入口，删去改名项旧导出、扁平部件别名、废弃 props、旧 registry 项与旧文档路由。构建内部可以继续按依赖分层。未改名的家族仍有同一个自然地址。例如原来的 `CollapsibleTrigger` 改为从家族入口取得的 `Collapsible.Trigger`。原来的 `/docs/components/banner` 退出，站内引用直接指向 Alert 的通栏示例。
- **安装口径。** 延续现有 `@ringkits` registry。目标 React 19 项目配置 registry 后可用 `npx shadcn@latest add @ringkits/button-group`。一个家族以新名字拉齐必要依赖，包安装和源码安装各给可编译的 import。底层依赖项保留在 registry，目录计数只统计用户可选家族。Pro 参考仅供本地评审。
- **消费端。** 先用旧入口枚举实际调用点和待迁移持久化格式，再在同一发布候选内改库、官网、Storybook、工作台、配方、项目 skill、机器文档和 consumer fixture。核对已知外部项目（含 walk-me-through）的实际依赖与锁文件，列出需配套迁移的版本。React 应用能从打包后的产物运行后再切换发布。旧文档引用和站内链接直接换新地址。
- **用户状态。** 本地备注、回复、已处理状态、库来源和原时间必须可核对。迁移前做快照，用旧家族/用法 ID → 新归属清单一次性迁移。历史事件可封存为只读，活动索引按新 ID 写入。合并后保留原用法，退目录项可在归档或对应配方找到。用唯一事件 ID 对账，重复执行结果一致，迁移时新写入的备注只计一次。发布包中没有旧 ID 分派或跳转。持久化工作区和用户偏好单独核对，接口换代不授权清空数据。
- **删除证明。** 打包后对旧导入、旧 prop 和已改名 URL 做负例。双安装路径的正例使用真实产物。检查静态站、搜索、llms.txt、registry 和生产资源中没有过期入口或私有评审材料。迁移说明只说明一次性改法。

## 执行顺序与通过条件

| 关口 | 工作 | 可以进入下一步的证据 |
| --- | --- | --- |
| 1　冻结边界 | 逐行审定 97 项、对照现有取舍与全部备注，明确每个公开部件、宿主职责、可复制样例和删除去向。建立旧→新映射，给每条反馈关联家族或共用问题。 | 97 个旧 ID 恰好出现一次。已明确想要的 Button、ToggleGroup、Toolbar、InputGroup 均有去向。所有注释 ID 和来源可追到。 |
| 2　打通样板 | 在同一候选分支打通 ButtonGroup、Collapsible、SettingsSection，从公开导入、示例源码、Storybook 到 API、registry 和就地批注。同步修正文档滚动、预览及代码的共享实现。 | 从目录到装入空 React 19 工程走通三次。Input 补检字体、API、错误边缘。亮暗两套现场截图及键盘记录齐全。样板验收前暂停批量搬运。 |
| 3　按用途迁移 | 先动作、输入、选择，再导航、布局、浮层、内容，随后复杂数据和专业编辑器。通用问题只修在 token、公共组件或文档渲染器。每个家族选出能证明差异的示例。 | 各家族都有一个可用入口、一份可运行样例和独立的行为验收。专项件附其领域用例。同类批注可追到同一修复。 |
| 4　一次切换 | 切换 exports、安装清单与规范 URL，替换全部内部调用和可交付的消费端，迁移历史状态，移除旧实现及旧发布入口。 | `npm run check`、`npm run build`、`npm run registry:test`、`npm run consumer:build` 及受影响的 Playwright 交互通过。新入口正例、旧入口负例、备注数量和发布产物复核通过。 |

最终人工验收沿同一条路径执行。用 1303 × 1253 和窄屏、浅色和暗色、密度两端和一个中间值，从冷启动找 Button，打开拆分菜单，复制代码，直达 API，水平滚动表格，快速滚到页末，切换跨库参考，记一条评审并刷新。另在 Settings 页验证零自动弹窗、在 Collapsible 页验证多实例键盘交互。保存截图、滚动尺寸、复制文本比对及安装结果，全部从新发布候选采集。
