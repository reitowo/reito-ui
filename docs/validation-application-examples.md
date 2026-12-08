# 应用示例验证 · 2026-11-25

工作目录：`D:/ringkits/ring-ui`。新增应用只消费本库公开组件和共享 tokens，没有应用专用样式表、商业源码、品牌素材或外部服务调用。

## 可运行页面

| 页面 | 实际行为 |
| --- | --- |
| `/templates/operations` | 渠道、状态与文字筛选同时更新销售统计和订单；详情保存履约备注；单笔与批量发货；导出筛选结果 CSV；订单状态和备注在本浏览器保存。 |
| `/templates/analytics` | 7/14/28 天与上一周期比较；访问量、注册数、收入切换；渠道详情与单渠道分析；漏斗；导出渠道汇总 CSV。按事件次数统计，不声称用户去重或跨周期归因。 |
| `/templates/projects` | 新建任务；优先级筛选；键盘或鼠标跨列移动；任务状态、负责人和描述编辑；列表视图；本浏览器保存。 |

查询参数 `view=orders`、`view=channels`、`view=list` 分别进入履约、渠道、列表工作区。`/templates` 统一发现入口保留 Dashboard、Chat、Landing 基础模板。

Kanban 新增 `renderCard` 内容插槽，共享移动按钮与状态行为保持不变。Storybook 增加“组合 · 卡片内容”，负责人、优先级与独立详情动作可由宿主组合。残留的 affect Storybook glob 和 alias 已删除。

## 实际检查

- `npm run check`：退出码 0。包含组件源码检查、生成物、目录、文档、设计规则、tokens 审计和所有 workspace 的 TypeScript 检查。
- token 审计：406 个文件，0 未批准项，29 个已有精确例外，6202 处 token 引用。新示例没有增加例外。
- `npm run build`：退出码 0。构建 UI、Lab、Storybook、Workbench；直接入口与资源检查 304 项。新增三条应用直接入口已纳入检查。保留了现有的大于 500 kB bundle 提醒。
- `npx playwright test --config playwright.examples.config.ts`：最终 23/23 通过（24.0 秒），包含新应用和现有 Kanban 的相关交互。
- 覆盖备注与发货刷新恢复、筛选后 CSV、空结果、隐藏选中订单不被误发货、周期与渠道分析、任务创建/修改/刷新、筛选移动不丢卡片、拖放/键盘/点击移动、保存失败/重试、只读与焦点，以及独立卡片插槽动作。
- 窄屏 390×844 下检查 dark/light × compact/comfortable 的导航和文档横向溢出；看板和表格保持内部滚动。
- Storybook Controls 回归曾因 Manager 控件变化早于预览参数更新而失败；测试改为等待预览中的只读禁用/恢复行为实际发生，再操作卡片，没有加入固定等待或跳过断言。修正后单项和完整 23 项均通过。

日志：`.logs/examples-20261125-{check,build}.log`、`.logs/examples-20261125-interactions-final.log`。前面的失败记录保留，最终结果以上述 final 日志为准。

## 视觉核对

实际查看用户提供的三张深色工作台截图，来源见 [references.md](references.md#原创业务应用示例2026-11-25)。比较的是安静侧栏、功能分组、数据层级、短工具栏和按需详情，不复制安全事件内容、实体、数值、画布、素材或布局。

实际在浏览器查看三个桌面应用，核对店铺运营的浅色和深色最终版本。另保存并查看 dark/light compact 的桌面与窄屏页面截图：`.logs/examples-20261125-{operations,analytics,projects}-{dark,light}.png` 和相应 `-mobile.png`。桌面尺寸 1451×1000，窄屏 390×844。

移除重复本地工作区标签、口号、单系列图例，以及没有批量操作的表格勾选框。保留日期、金额单位、退款排除口径、统计定义、本地保存和键盘操作提示。无标题图表使用显式 Panel.Content，仍由共享区域持有内距。

剩余差异：参考页面具有更密集的实体与关系图；这里提供三个独立业务流程，导航项更少、图表区域更大。没有进行或宣称像素一致性比较。示例使用有限本地数据，没有服务端分页、真实订单/支付、身份权限或外部协作。

## 目录迁移核对

原目录 `C:/Users/ring/Documents/ChatGPT/design` 已完整复制到 `D:/ringkits/ring-ui`，包括 Git、未提交修改、依赖和忽略文件。只读 robocopy 核对为 314685 个文件、0 失败、0 不匹配，日志在 `D:/ringkits/ringui-verify.log`。迁移时 `.git/index`、`.git/HEAD`、锁文件和关键源码的 SHA256 与原目录一致，Git 原有状态保留。

活动 workspace junction 已指向 D 盘；`import.meta.resolve('@ringkits/ui/basic')` 解析到 D 盘公开产物。`git worktree repair` 已修复 4 个外部 worktree 的 Git 关联。原 junction 以 `.pre-move` 名称保留，不作递归删除。

旧 C 盘目录被当前工作区进程占用，重命名失败，仍完整保留；没有宣称旧副本已删除。新增页面、修改、构建和测试都在 D 盘进行。

`apps/storybook/debug-storybook.log` 保持不变，最终 SHA256：`94754B19CDB119F494EC31A924D6BB81BB94559A9BFD41E56D3D9927962815D7`。

## 合并工作台与主题编辑（2026-11-25）

`/templates` 现在直接打开栈桥工作台。原有业务地址进入同一套侧栏，客户、收件箱、设置、助手和服务方案保留原来的可操作入口。总览组合 Item、Meter 和 Timeline，订单有主数据表，分析以趋势、漏斗和渠道明细为主，任务使用 Kanban 和 ResourceList，客户使用 ResourceView 和 PropertyList，排程使用 Scheduler。助手使用 Composer、Conversation、ModelSelector、PromptSuggestions 和 MessageActions。

主题编辑器沿着配色、字体、样式和导出四个步骤组织参数。明暗色板分别保存，字体与布局参数共用。预览草稿跟随当前业务工作面，离开编辑会恢复最后应用的配置。编辑器也能搜索目录里的 143 个组件，其中基础 75 个、复杂 44 个、AI 24 个。组件入口复用正式目录的懒加载映射与公开文档地址。143 个是编辑器可选预览数，业务页面只采用场景所需的一部分组件。

CSS 依赖原有 Ring tokens 样式，分别针对明暗作用域导出变化值。JSON 包含两套 ThemeConfig，React 下载示例可以直接消费库组件和主题配置，默认按钮变体等组件属性随 JSON 或 React 一起导出。浏览器用户可应用草稿并在当前浏览器保留。产品图标替换、任意字体安装和外部组件注册表不在此版本范围内。

对比对象为 [tweakcn 编辑器](https://tweakcn.com/editor/theme)、用户提供的 tweakcn 深色截图和 [Graphical 官方预览](https://www.graphicalui.com/marketing/preview?mode=light&tab=theme&theme=atlas)。本地实际查看深色订单页与编辑面板并保存浅色桌面、窄屏截图。本地将业务侧栏、主题编辑和预览横排，窄屏纵向排列。尺寸滑杆使用 Ring 的填充轨道，和 tweakcn 的横向细轨与圆形把手存在差异。字体提供本库默认字体栈、系统字体和衬线字体。


最终 `npm run build`、`npm run check` 与 `npx playwright test --config playwright.examples.config.ts` 均退出 0。构建核对 305 个直接入口和资源，tokens 审计 411 个文件、0 个未批准项。Playwright 最终 45/45 通过，覆盖共享导航、原业务操作、排程编辑后刷新、浅深主题与 390 宽度、预览草稿、实际 CSV/CSS/JSON 下载和保存后刷新。组件选择器断言 143 项，并实际打开基础 Button、复杂 Kanban 和 AI AgentTaskCard 三个预览。桌面和窄屏截图见 `.logs/unified-theme-workspace-{dark,light}.png` 和 `.logs/unified-theme-mobile.png`。

## Ring UI 主题工作台复核

六个既有示例共用 Dashboard 导航。主题编辑面板可在业务页面和组件间切换，实时预览共用草稿。样式步骤按尺度、形状与阴影、动效分组。浅色和深色分别编辑色板，排版和几何参数由两套主题共用，CSS、JSON 和 React 使用同一份配置。站点显示名为 Ring UI，包导入沿用 `@ringkits/ui` 和 `@ringkits/tokens`。

复查用户提供的深色 Input Mask 文档与主题浮层，浏览器测得浮层调整前可见宽度 288px、内容宽度 311px，调整后两者均为 320px。查看桌面深浅和 390×844 的窄屏截图，核对浮层操作、主题编辑、业务页和覆盖式滚动条。Ring UI 在工作面旁使用带数字输入的粗轨，浅深编辑及预览入口的参考见 [references.md](references.md#ring-ui-工作台主题编辑和滚动)。桌面保留业务侧栏，窄屏纵向排列编辑和预览。

截图保存在 `.logs/ring-polish-after-docs.png`、`.logs/ring-polish-after-theme.png` 和 `.logs/ring-polish-workspace-{dark,light,mobile}.png`。

最终 `npm run check` 和 `npm run build` 均退出 0。token 审计 0 个未批准项，构建检查 305 个资源及入口。`npm run test:composition -- --workers=3` 通过 58 项。构建结束后运行站点回归，通过 83 项，覆盖六个示例的统一入口、主题持久化、浅深配置导出、覆盖滚动条、键盘选项和减少动态效果设置。日志在 `.logs/ring-polish-{check,build,composition}-final.log` 和 `.logs/ring-polish-interactions-verified.log`。
