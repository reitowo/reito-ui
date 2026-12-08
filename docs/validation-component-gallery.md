# 完整组件图库验证 · 2026-10-31

## 实现

- 全部现有 267 个族以真实共享 Demo 生成预览，不再仅给三项精选工作流提供缩略图。每个卡片保留一个 canonical 文档链接；演示控件不放在链接内部。
- 组件、区块、插画和动效采用三列节奏；屏幕采用双列。间距 14px、预览高度 230px、卡片 6px inset / 14px 圆角、单行 13px 标题和描述来自实际浏览器测量，均进入 `components.gallery` tokens。屏幕另有独立画布尺寸。
- 单一 `_preview.html` 内部 noindex 资产运行真实 Demo，隔离 ID、弹层、全局监听和焦点；文档 body inert。消息校验 origin 和具体 window，传递 mode、density、colors、scale、surfaceStyle、token overrides 与 component defaults。并非新增对外组件页面。
- 视口附近才挂载 iframe，远离视口卸载。实际初始 209 卡片页面仅挂载 6 个预览；手机另保留可滚动列表。缩略图 transform 仅表示展示比例，密度仍由实际主题变量改变。
- 搜索与内容类型合并一行，单一分类不重复展示标题。全部类型视图按内容类型分组，用途过滤保留。移除消费者描述中的“公开文档重建”前缀，许可与来源保留在专门文档。
- 补测发现正文为 14/22px、说明才是 16/24px，已拆开角色并降低正文灰阶。标题仍为 32/44px；图库页标题为 24/30px。未更改应用正文的 Text/reading 角色。

## 检查

- 全图库 9 项专项通过，包括全部 267 个族逐项挂载、真实文档 ID、可见内容、单一链接、无主页面弹窗泄漏、无横向溢出，以及深浅色、舒适密度、手机、axe 和焦点检查。日志 `.logs/gallery-canvas-recheck.log`；首个带完整追踪的长遍历主动中止，不作为通过证据，最终专项目录遍历关闭重复追踪后完整执行。
- 顶部去重和布局收敛后，相关 16 项目录、键盘、主题、焦点、回收、深浅色/两档密度/两种宽度的详情预览检查再次通过。日志 `.logs/gallery-layout-final-tests.log`。缩略图渲染实现没有在两次验证间改变。
- 最终 `npm run check` 与 `npm run build` 均通过：622 文件 token audit、0 未批准项、29 个已有精确例外；UI / 网站 / Storybook / Workbench 构建和 549 个入口资源检查通过。日志 `.logs/gallery-final-check.log` 与 `gallery-final-build.log`。
- 合并移动端断点后，相关深浅色图库 / 阅读 / 手机 / axe 检查 4 项再次通过（`gallery-mobile-final-tests.log`）。
- 使用 `/ring-ui/` base 单独构建并通过 549 个静态资源检查；启动实际生产 preview 服务，浏览器验证带 base 的 iframe 资产、共享示例、canonical 跳转和独立入口 noindex/inert：1 项通过（`gallery-subpath-build.log`、`gallery-production-smoke.log`）。生产预览进程验证后关闭，原开发服务保留。

## 视觉证据与限制

来源、精确几何和颜色见 `references.md` 及 `.logs/reference/gallery-metrics.json`、`reading-tones.json`、`reading-spacing.json`。本地浅色预览在 `.logs/gallery-illustrations-light.png`，深色屏幕图库在 `.logs/gallery-screens-final.png`。图库卡片列宽在同一视口已与参考的约 305.104px 对齐。

图库完整不等于全库视觉完成。Cover Flow、Empty Calendar 等原有实现仍显露出占位结构；AgentGraph 已重做为网络，但独立布局仍有差异；其各自排版、图形、状态、动效仍需逐个重做。全库文字、所有模块间距、完整安装交付与 6 个缺失参考组件也没有通过本轮窄检查来替代验收。Agent Graph 的公开网络布局已检查，作为下一项重建依据。

后续共享预览适配补上自然高度拟合、桌面工作画布、单项筛选固定列宽、API 名称搜索、真实 Demo 模块地址与统一相关卡片。所有 267 项的边界与隔离检查再次通过；具体失败、修复、当前证据及闭合弹窗等剩余差异见 [预览适配验证](validation-preview-presentation.md)。

## 目录比例与批量显示复核

参考用户提供的深色组件目录截图（`codex-clipboard-b86696ce-b1dc-4c59-b406-c7b7814d19d7.png`），并使用桌面浏览器在同一路由复现。1450×1080 下，首张卡片的预览区从约 353×230 px 调整到 365×184 px。旧预览窗口缩到约 213 px 宽，新窗口贴合卡片，Tool Call 的实际示例约 292 px 宽。会话、权限、任务和恢复点采用组件本身的代表状态，详情页提供完整操作。

实际查看了更新后的深色桌面、浅色数据展示分类、1820px 宽屏和 390px 窄屏。宽屏显示四列，窄屏显示一列。目录移除了重复的类目角标和连同卡片边框出现的第二层画框。视觉记录为 `.logs/ring-directory-before.png` 和 `.logs/ring-directory-after-{dark,wide,light,mobile}.png`。

每批进入预加载范围的示例各自在隔离窗口中渲染，内容和字体就绪后同批显示。长时间未响应的预览显示打开详情的提示，滚远后回收相应窗口。测试拦住一个首屏预览，确认其他同批预览完成时仍未呈现，放行后观察到七张代理卡片在同一次 DOM 更新中显示。

最终 `npm run check`、`npm run build` 均退出 0。站点与目录 Playwright 回归 33 项通过，包含 143 张缩略图、预加载与回收、搜索、浅深主题、密度和窄屏。记录见 `.logs/ring-directory-{check,build,test}-final.log`。

## 目录示例的实际字号与控件尺寸

根据用户对卡片内部组件尺寸的反馈，复核旧版深色目录和桌面、390px 窄屏的实测截图。去掉预览里整块内容的缩放，使用目录字号与控件倍率。Tool Call 的重试按钮从约 27.4px 高放到 36px，字体从实际约 11.1px 放到 14.6px。Agent Task Card 的完成动作在视口内完整可见。大型示例在正常尺寸下显示开头的局部，使用边缘渐隐提示内容延续。示例里触发的滚动只能发生在组件内部，预览外层不会被带到中段。完整交互通过组件标题打开。

截图位于 `.logs/ring-preview-scale-{before,dark,mobile,data,tool-call}.png`。参考记录采用本次用户指出的目录截图和同一站点的上一版，其中首张卡片的外框高度相同。

`npm run check` 与 `npm run build` 通过，站点与目录 33 项回归通过。覆盖 143 个预览、首屏同批显示、Tool Call 和 Agent Task Card 的完整按钮，以及已缓存的画廊图片。记录见 `.logs/ring-preview-scale-final-{check,build,tests}.log`。

共享图片画廊与查看器的 26 项交互、键盘与无障碍测试也通过。记录见 `.logs/ring-preview-scale-gallery-tests-final.log`。

## 直接渲染目录预览

组件目录和详情共用同一份演示模块，附近的示例在同一 React 页面中渲染。目录示例使用 inert，初始化时不会消费侧栏快捷键，也不会用 Listbox 活动项滚动宿主页面。暗色桌面截图 `.logs/ring-inline-dark.png` 与上一版目录截图对照，Tool Call 的按钮高度实测均为 36px，字号为 14.625px。

在同一台机器、同一 Edge 和 1450×1080 视口上，分别用三个新浏览器上下文测量从导航到首批 12 个预览就绪。旧版为 3279、1501、1520ms，新版为 1044、1008、915ms，中位数从 1520ms 到 1008ms。浏览器的文档请求从 13 个降为 1 个。构建、静态检查和 33 项目录与站点回归通过，覆盖全部 143 个直接渲染示例。日志见 `.logs/ring-inline-{before,after}.log` 和 `.logs/ring-inline-{build,check,tests}-final.log`。
另有 3 项 Listbox 正常交互回归通过，涵盖选中、输入焦点与活动项。

## 目录分区和侧栏顺序

以用户标注的深色目录为对照。旧版在单个网格中从 Tool Call 开始，修复后目录和侧栏共用同一组数据，依次显示基础组件、复杂组件、AI 组件。每层按左栏的用途和组内顺序分区，首区从 One Time Code、Input、Input Tags 开始。选择单个用途后，页标题提供用途名称，结果仍按层级分区。窄屏将用途选择和搜索放在同一行。

实际查看了 1450×1080 深色桌面和 390×844 浅色窄屏，首张预览分别为 365×184 和 322×184，无横向溢出。浏览器中均有 143 张卡片、0 个 iframe。长示例仍会在卡片底部渐隐。截图为 `.logs/ring-catalog-grouped-desktop.png` 与 `.logs/ring-catalog-grouped-mobile.png`。

`npm run check`、`npm run build` 和 34 项目录与站点 Playwright 回归均通过。新增回归逐层比较目录与侧栏的分类及组件链接顺序，并验证窄屏用途筛选。日志为 `.logs/ring-catalog-grouped-{check,build,tests}.log`。

## 代表状态和目录返回

以用户提交的 `codex-clipboard-06e188b4-fb1b-480d-89c0-bfb427983507.png` 为对照。验证码和输入相关组件去掉了测试开关、重复回显和演示说明。代理示例优先展示正常状态。预览内容按需要撑高，复杂组用较宽的卡片列。卡片顶部标题是进入文档的链接，预览保留惰性语义，详情仍提供完整操作。预览延迟加载和回收时保留已测量高度，避免短暂离开视口触发卸载。

用途选择合并成一个下拉，与左栏高亮同步。未筛选时右侧已显示目录分区，左栏默认把三个组件层级收起。清除搜索会回到输入框。窄屏页头保持一行，目录可用 Esc 关闭。通过卡片进入详情后，浏览器返回会定位该卡片并恢复焦点。

对照截图为 `.logs/ring-polish-final-{1450,820,390}.png`，宽屏和中间宽度为深色，390px 为浅色。长日历和排程保留完整内容所需高度。预览资源下载失败时仍可通过卡片标题进入组件文档。

`npm run check`、`npm run build` 和 40 项 Playwright 回归均通过。逐项实测 1450、820、390px 下的目录预览，三个宽度均未发现横向溢出。浏览器返回位置由独立 Edge 会话复核，桌面偏差小于 1px，手机位置一致。构建、检查和交互日志为 `.logs/ring-polish-{build,check,tests}-final.log`，预览几何检查为 `.logs/ring-polish-final-geometry.jsonl`。最终独立设计评分 34/40，改前基线 25/40。

## 文档侧栏

对照用户标注的深色侧栏截图（`codex-clipboard-1177a772-e290-41b5-b03c-195bbcdfd1e3.png`）。文档子导航以留白分组，链接共享同一缩进，组名保留在列表的无障碍名称中。深色 1450px 桌面和浅色 390px 窄屏均确认只高亮当前文档，且无横向溢出。窄屏展开后仍可在侧栏区域滚动。对比截图见 `.logs/docs-sidebar-{before,after}-{dark,light}.png`。

`npm run check`、`npm run build` 和 44 项 Playwright 回归通过，其中包含键盘切换文档、高亮、侧栏折叠动效和减少动态效果。Impeccable 布局源码扫描无命中。

## 文档页滚动、底栏和页头

根据后续标注恢复「开始」「指南」「配方」三个可见标题。实测 1450px 深色桌面和 390px 浅色手机上，标题文字与下方链接文字左边缘一致，选中背景位于缩进后的链接区域。

对照 1454×1253 深色桌面的浏览器标注，页头改为固定栏，正文和侧栏导航分别滚动，`llms.txt` 的底栏分隔线铺满侧栏。桌面外层页面没有垂直滚动量，底栏贴齐视口底部，「组件」页头入口和目录标题的文字左边缘均为 276px。390px 浅色窄屏验证正文跟随页面滚动，展开的侧栏目录可在自身区域滚动。截图为 `.logs/docs-shell-{dark,light}.png`。

`npm run check`、`npm run build` 和 45 项浏览器回归均通过。新增测试用滚轮验证两栏不会带动对方，页头和底栏保持原位。Impeccable 布局源码扫描无命中。
