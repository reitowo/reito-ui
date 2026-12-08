# Ring UI 组件分层

每个家族在组件目录中对应一个页面，完整清单来自[生成目录](../apps/lab/src/catalog-manifest.json)。

| 用途 | 入口 |
| --- | --- |
| 布局、表单控件、菜单、弹层、反馈 | `@ringkits/ui/basic` |
| 数据交互、树、工作区、编辑器 | `@ringkits/ui/complex` |
| 代码及 Markdown 展示 | `@ringkits/ui/content` |

## 基础层

基础公共入口见 [`basic.ts`](../packages/ui/src/basic.ts)。下表按用途列出共享原语和控件，原语导出见 [`primitives/index.ts`](../packages/ui/src/primitives/index.ts)。

| 用途 | 组件族 |
| --- | --- |
| 操作 | Button、ButtonGroup、Toggle、ToggleGroup |
| 表单 | Input、Textarea、Label、Field、InputGroup、InputOTP、Checkbox、RadioGroup、Switch、Slider、Select / SelectInput、Combobox |
| 弹层与提示 | Dialog、AlertDialog、Drawer、Popover、Tooltip |
| 导航与展开 | Tabs、Accordion、Collapsible、Breadcrumb、NavigationMenu、Menubar、ContextMenu、DropdownMenu、Pagination、Sidebar |
| 数据与选择 | Command |
| 信息展示 | Alert、Avatar、Badge、Card、Empty、Item、Kbd、Progress、Skeleton、Spinner |
| 布局 | AspectRatio、Splitter、ScrollArea、Separator |

| 本地 Base UI 组合族及实际导出 | 关键契约与边界 |
| --- | --- |
| [`ToastProvider / useToastManager / createToastManager`](../packages/ui/src/basic/toast.tsx) | 用 Provider 声明通知区域，在其范围内通过 manager 新增、更新和关闭通知。Provider 支持 `viewportLabel / viewportClassName / closeLabel`，保留 Base UI 管理器、计时和焦点语义。通知中的实际业务操作由宿主提供。 |
| [`OneTimeCode`](../packages/ui/src/basic/one-time-code.tsx) | 展示宿主提供的验证码和剩余秒数；锁定、刷新和过期时隐藏原值，复制回调支持等待、失败反馈、重复请求和旧结果抑制。生成、认证、计时及剪贴板由宿主负责。 |
| [`InputTags`](../packages/ui/src/basic/input-tags.tsx) | 必填 `label`；`value / onValueChange` 可受控，未受控时支持 `defaultValue`。支持分隔输入、批量粘贴、IME、本地/异步建议、异步创建、重复/数量规则、原位编辑、标签级禁用/错误、键盘 chip 导航和原生重复表单值。只允许从既有选项中多选时，使用 Combobox 的 multiple 模式。 |
| [`ColorPicker / ColorInput`](../packages/ui/src/basic/color-picker.tsx) | 必填 `label`；文本接受 HEX/RGB/HSL 并按 `format` 规范化，支持透明度、无效草稿恢复和提交事件。ColorPicker 增加弹出/内联色板、区域、色相/透明度、RGB(A) 通道、预设和键盘路径；颜色值由宿主管理，chrome 消费共享 tokens。 |
| [`PasswordInput`](../packages/ui/src/basic/password-input.tsx) | 必填 `label`；在原生密码输入上增加可访问显隐、宿主规则与内联强度反馈。默认强度按规则结果计算，允许宿主替换算法或关闭反馈；转发 ref、autocomplete 与表单属性，业务错误由宿主传入。 |
| [`InputMask`](../packages/ui/src/basic/input-mask.tsx) | 必填 `label / mask`；公开 raw 值并格式化 display 值。支持数字/字母/字母数字与自定义槽位、可选尾段、粘贴、字面量删除、IME、三种未完成策略和 raw FormData；日期与数字语义校验使用专门字段。 |
| [`Listbox`](../packages/ui/src/basic/listbox.tsx) | 必填 `label / options`；常驻单选或多选列表，焦点留在列表并通过 `aria-activedescendant` 暴露活动项。支持受控选择/活动项/搜索、分组、图标与说明、禁用项、Shift 范围、批量选择、清除和重复同名 FormData；`virtual` 提供大数据窗口、远端选择定位、活动项保留与范围回调，loading/error/retry 由宿主驱动。 |
| [`NumberField`](../packages/ui/src/basic/number-field.tsx) | 必填 `label`，其余值、范围、步进、格式与提交事件采用 Base UI NumberField Root 契约。支持 `description / error / incrementLabel / decrementLabel`；宿主应允许输入过程中的 `null`，不能把空输入强制解释成 0。 |
| [`Meter`](../packages/ui/src/basic/meter.tsx) | 必填 `label`，数值与范围采用 Base UI Meter Root 契约；支持 `description / valueLabel`，`tone` 为 `default / success / warning / danger`。表示容量、配额或质量等有界测量；异步任务进度使用 Progress。 |
| [`Meter / ProgressGroup`](../packages/ui/src/basic/meter.tsx) | 必填 `label / items`，每段有稳定 ID、标签、数值和可选说明/色调；总值由非负有限段相加。Meter 分段模式表示容量、配额或分类构成，ProgressGroup 表示任务进度并支持 `indeterminate`。超额保留真实文字并将 ARIA 当前值限制在上限，零值、图例位置和隐藏图例均有明确契约。 |
| [`Rating`](../packages/ui/src/basic/rating.tsx) | 必填 `label`，`value / onValueChange` 可受控，未受控时使用 `defaultValue`；空值为 `null`。支持 1 / 0.5 / 0.25 步长、1–20 级、三档尺寸、语义色、清除、悬停预览、自定义图标、只读/禁用/必填/错误和原生 radio 表单值。赞踩等离散反馈继续使用明确动作，不自动映射为评分。 |
| [`Knob`](../packages/ui/src/basic/knob.tsx) | 必填 `label`，`value / onValueChange` 可受控，未受控时使用 `defaultValue`；支持 min/max/step、环形指针拖动、方向键/Home/End/Page 键、提交回调、三档尺寸/线宽、语义色、范围文字、格式化、只读/禁用/错误和隐藏表单值。范围输入仍使用 Slider，精确文本编辑使用 NumberField。 |

需要按钮尺寸、输入焦点、菜单键盘行为或主题修复时，先改共享 token 或对应基础组件。新增产品页面应组合已有 API；选择器的 `onValueChange`、复选框的 `onCheckedChange` 等必须按实际类型使用，不能沿用旧 API 名称。

[Combobox](components/combobox.md) 提供本地及远程的单选与多选。

## 复杂层

公共导出见 [`complex/index.ts`](../packages/ui/src/complex/index.ts)，可交互演示见 [`complex/catalog.tsx`](../packages/ui/src/complex/catalog.tsx)。

| 组件族及实际导出 | 关键契约与边界 |
| --- | --- |
| [`OverlayProvider / useOverlay`](../packages/ui/src/complex/overlay-provider.tsx) | Provider 包围调用点；`open` 返回稳定 ID、result Promise 与 close/dismiss/patch 句柄。支持 Dialog/Sheet/AlertDialog、递归栈、焦点归还、closeAll、父层关闭与卸载收口。固定局部浮层继续使用声明式基础组件。 |
| [`InlineEdit`](../packages/ui/src/complex/inline-edit.tsx) | 必填 `label / value / onValueChange`；支持文本/数字草稿、同步校验、可取消异步 `onSubmit`、受控 editing、只读/禁用与焦点恢复。`renderDisplay / renderEditor` 可替换内容，自定义编辑器应透传可访问 inputProps。 |
| [`Toolbar`](../packages/ui/src/complex/toolbar.tsx) | 必填 `label / groups`；action/toggle 项共享稳定 ID、标签、图标、快捷键、disabled/loading 和宿主回调。`scroll` 保留全部行内动作，`menu` 按容量与 never/auto/always 优先级移动动作。行内使用 roving focus，菜单复用 Base UI 键盘和焦点恢复。 |
| [`Banner`](../packages/ui/src/complex/banner.tsx) | 必填 `title`；复用 Alert/Button，支持五种语义、单动作、关闭、受控可见性和显式 off/polite/assertive live 边界。长内容与窄容器保留操作；不用于装饰统计条。 |
| [`User`](../packages/ui/src/complex/user.tsx) | 必填 `name`；组合 Avatar、辅助说明、文字状态与独立动作。长字符串截断并保留 title，缺头像自动生成缩写；动作可分别 disabled/loading，整行 disabled 禁用全部动作。三档尺寸和三种表面只消费共享 tokens；导航、选择与菜单由宿主组合。 |
| [`ConfirmPopover`](../packages/ui/src/complex/confirm-popover.tsx) | 必填 `trigger / title / onConfirm`；锚点 modal Popover 提供取消、Escape、焦点循环与关闭后触发器焦点恢复。Promise 确认提供 pending、重复提交保护、失败 alert 与重试；`pending / error / open` 也可由宿主控制。长条款或需要输入的确认使用 AlertDialog。 |
| [`ButtonGroup mode="split"`](../packages/ui/src/primitives/button-group.tsx) | `label / onAction` 定义默认命令，`items` 定义稳定 ID、标签、图标、快捷键、禁用/忙碌与条目回调。整组、主按钮和菜单按钮可独立禁用；主操作、菜单内容与单条目可独立 loading。`open / onOpenChange` 可控制弹层；菜单复用 Base UI 键盘、类型查找和焦点恢复。快捷键属性只声明宿主绑定，不注册全局监听。 |
| [`DataTable`](../packages/ui/src/complex/data-table.tsx) | 泛型 `data` / `columns` 与稳定 `getRowId`；本地或 manual 远程筛选、排序、分页，类型化列筛选、列管理/固定/宽度，层级展开、详情、数据行分组/聚合，带校验和失败恢复的编辑事务，范围明确的导出请求和版本化视图偏好，以及可定位、动态测量并报告加载边界的行窗口化。所有状态、持久化、文件生成、网络和缓存均可由宿主接管。 |
| [`TreeSelect`](../packages/ui/src/complex/tree-select.tsx) | 在 Popover 中复用 Tree 的完整节点模型。支持可搜索的单选与三态复选、受控值/展开/查询/弹层、清除、懒加载和原生表单值；筛选只改变可见投影，不丢失隐藏选择或半选计算。 |
| [`Cascader`](../packages/ui/src/complex/cascader.tsx) | 以并列层级面板浏览任意深度的选项树，值为完整稳定 ID 路径。默认只提交叶节点，可显式允许选择分支；支持受控路径、末级/完整路径显示、lazy 子项、错误重试、清除、方向键导航和 JSON 表单值。 |
| [`TreeTable`](../packages/ui/src/complex/tree-table.tsx) | 原生 table 上的 row-focused ARIA treegrid。泛型节点用全树唯一 ID 与列渲染器；支持受控展开、单选或级联/独立三态复选、禁用分支、全选、方向键导航和折叠后的焦点回退。高级筛选、根分页与 lazy 子节点属于 TREETABLE-02。 |
| [`FileUpload`](../packages/ui/src/complex/file-upload.tsx) | `value?: QueuedFile[]` / `onValueChange` 可接管文件与 queued/uploading/success/error/canceled 状态；可选宿主 `transport` 接收 AbortSignal 与进度回调。支持本地校验、开始/取消/重试，以及默认开启的图片缩略图；失败与非图片有明确回退，移除、替换和卸载释放对象 URL。**组件不内置网络、存储或全屏图库。** |
| [`Timeline`](../packages/ui/src/complex/timeline.tsx) | `events` 包含稳定 ID、标题、说明、可选时间与内容；`status` 为 `complete / current / error / pending`。按传入顺序呈现，不自动按日期重排，也不执行事件。 |
| [`Stepper`](../packages/ui/src/complex/stepper.tsx) | 必填 `steps`、`value`；可选 `onValueChange` 控制导航。每步可设 `disabled`、`error` 和说明。允许跳步及业务验证由宿主决定；它不负责保存整个流程。 |
| [`SettingsSection / SettingsRow`](../packages/ui/src/complex/settings-section.tsx) | `SettingsSection` 提供必填 `title` 与可选 `description`、`actions`、`children`。`SettingsRow` 提供 `label`、`description` 和控件区域。行标题不会自动成为内部控件的 label，宿主仍须提供 `aria-label` 或显式 `<label>` 关联。 |
| [`DashboardPanel / WorkspacePane / ResizableWorkspace / WorkspaceLayout`](../packages/ui/src/complex/workspace.tsx) | `DashboardPanel` 提供自由窗口区域；`WorkspacePane` 提供独立滚动区。`ResizableWorkspace` 保留水平/垂直两栏、键盘调整及受控百分比。`WorkspaceLayout` 组合 navigation/workspace/inspector 三槽，在宽容器显隐辅助面板、窄容器切换单一活动面板；`useWorkspaceLayoutState` 独立保存显隐与当前面板，`useResizableWorkspaceState` 继续保存 Sidebar 与基础分栏比例。 |
| [`CommandSearch / ApplicationSearch`](../packages/ui/src/primitives/command.tsx) | `CommandSearch` 是可内嵌的分组搜索面，支持当前范围、加载/失败/重试与受控查询；命令具备稳定 ID、标签、说明、关键词、禁用项、动作标签及快捷键提示。`ApplicationSearch` 将其组合为应用级 Dialog，注册可配置的全局快捷键，处理异步动作、失败恢复与焦点归还。搜索结果、查询传输和动作副作用均由宿主注入；中文 IME 的候选确认不会触发命令。 |
| [`ContentToc`](../packages/ui/src/complex/content-toc.tsx) | `sections` 提供稳定 ID、标题、说明、正文和嵌套章节；目录复用 Tree，正文复用 WorkspaceLayout 的单一滚动区。`value / onValueChange` 支持路由和滚动双向同步，并用 `reason` 区分 navigation/scroll。长标题、禁用项、空文档/章节、宽窄布局和目录显隐有明确状态；Markdown 解析、路由写入和远程内容由宿主负责。 |
| [`DiffViewer`](../packages/ui/src/complex/diff-viewer.tsx) | 必填 `hunks: DiffHunk[]`，每行由宿主明确提供 `kind`、修改前后文本及行号；`view / onViewChange` 可控制 `unified / split`。提供换行切换、局部滚动、文本增删语义和 `binary / error / emptyMessage` 状态。**组件不计算 diff，也不推断修改前后行的配对。** |
| [`LogViewer`](../packages/ui/src/complex/log-viewer.tsx) | `entries: LogEntry[]` 来自宿主，级别为 `debug / info / warning / error`。`query / levels / follow` 分别可受控；本地搜索与级别筛选，上滚暂停、明确操作恢复跟随。`onClear` 请求宿主清除数据，支持 `loading / error / disabled`。它不连接日志服务，也不执行终端命令。 |
| [`KeyValueEditor`](../packages/ui/src/complex/key-value-editor.tsx) | `value: KeyValueEntry[] / onValueChange` 必填，数组与稳定 ID 保留重复键和无效草稿。值支持 `text / number / boolean / select / date`，可带嵌套 `path`、逐项禁用/只读和验证；`onDraftValueChange` 报告键或值草稿的路径。`secret` 只遮罩文本显示，`onSubmit` 支持 Promise；组件不负责安全存储或嵌套对象写回。 |
| [`OrganizationChart`](../packages/ui/src/complex/organization-chart.tsx) | `nodes` 使用全图唯一稳定 ID；支持受控/非受控单选与折叠、禁用节点、内容模板和完整 ARIA tree 方向键。宽层级只在自身容器滚动，折叠后恢复到最近可见祖先。它只呈现层级关系，不提供任意节点/边编辑、拖动或缩放。 |
| [`TerminalPrompt`](../packages/ui/src/complex/terminal-prompt.tsx) | `entries` 与 `running` 由宿主持有；草稿、历史与输出跟随可受控。支持异步 `onSubmit / onCancel`、防重复、失败保留、Escape 取消和中文 IME。组件只呈现命令交互，不执行 shell、启动进程、发送信号或连接 PTY。 |
| [`RichTextEditor`](../packages/ui/src/complex/rich-text-editor.tsx) | Tiptap schema 持有真实文档树；`format` 明确 JSON/HTML/Markdown 输入输出，`value / onValueChange` 可受控并提供三格式 snapshot。内置可裁剪的紧凑工具栏，marks、普通/任务列表、段落对齐和 Emoji 都执行真实事务；链接面恢复选区，历史按钮与原生快捷键共用撤销栈。`/` 命令在顶层行首插入结构，`@` 提及支持本地/异步筛选、取消旧查询、禁用项、键盘选择/退出和三格式序列化；组合输入期间不执行建议。顶层块可用官方 DragHandle 原生拖拽、`Alt+Shift+↑/↓` 或菜单移动，并可转换结构、删除和从同一历史栈恢复。Image 扩展支持地址与宿主上传结果的三格式序列化；上传回调接收进度和 AbortSignal。可选补全 Provider 接收 snapshot、选区与 AbortSignal，结果先进入接受/拒绝审阅面，过期文档不能写回。任务列表可由 Markdown 往返；对齐只由 JSON/HTML 保留；Emoji 节点可导出为 shortcode，但当前 Markdown 解析不会恢复节点身份。严格拒绝无效 JSON，支持空、只读、禁用和宿主/解析/扩展错误。 |

公共布局组件适合编辑器、设置页和数据页共同复用。文件目录选择哪个文件、检查器何时打开、页面路由、数据请求与保存失败后的恢复，属于产品逻辑。将这些状态留在宿主，避免把一个聊天页的布局固定成整个组件库的默认结构。

[Tree](components/tree.md) 提供选择、复选、异步和拖放。[VirtualScroller](components/virtual-scroller.md) 提供列表及二维网格。[DatePicker](components/date-picker.md) 统一日期、时间及区间输入。

### 应用配方

[Dashboard 工作面配方](recipes/dashboard-workspace.md) 在 Storybook 中组合 Sidebar、DashboardPanel、WorkspaceLayout、DataTable、Form 与 ApplicationSearch，覆盖真实本地交互、偏好恢复和窄布局。[Content 工作面配方](recipes/content-workspace.md) 组合 文档索引、ContentToc、MarkdownContent、Toolbar 与应用搜索，连接文档集合、目录、阅读和相邻操作。配方数据属于示例层；Dashboard 是独立公共基础族，Content 复用已有复杂组件。

## 内容层

`CodeBlock` 使用显式语言和源代码字符串。`MarkdownContent` 接收宿主提供的 Markdown，通过 CodeBlock 显示围栏代码。两个组件的公开类型来自 [content/index.ts](../packages/ui/src/content/index.ts)。

### 设置分组

此例保存到组件内存，包含真实受控输入、开关及保存反馈。`SettingsRow.label` 是行标题，内部控件分别提供自己的可访问名称。

```tsx
import { useState } from 'react';
import { Button, Input, Switch } from '@ringkits/ui/basic';
import { SettingsRow, SettingsSection } from '@ringkits/ui/complex';
import '@ringkits/tokens/css';
import '@ringkits/ui/styles.css';

export function WorkspaceSettings() {
  const [name, setName] = useState('Graphite');
  const [notify, setNotify] = useState(true);
  const [saved, setSaved] = useState('');

  return <div className="ring-root">
    <SettingsSection title="工作区偏好" description="本地示例"
      actions={<Button disabled={!name.trim()} onClick={() =>
        setSaved(`${name.trim()}：提醒${notify ? '开启' : '关闭'}`)
      }>保存设置</Button>}>
      <SettingsRow label="工作区名称">
        <Input aria-label="工作区名称" value={name}
          onChange={event => { setName(event.target.value); setSaved(''); }} />
      </SettingsRow>
      <SettingsRow label="完成提醒">
        <Switch aria-label="完成提醒" checked={notify}
          onCheckedChange={value => { setNotify(value); setSaved(''); }} />
      </SettingsRow>
    </SettingsSection>
    <p role="status">{saved && `此示例已保存：${saved}`}</p>
  </div>;
}
```
