# 基础组件清理与组合验证（2026-11-08）

专门的 affect 层已移除：122 个组件族、npm 子入口、独立实现、样式、Storybook、演示文档、专用测试和相应 token。保留 basic 76、complex 44、ai 24，共 144 个组件族。购买的下载文件仍在 D:/affectui-downloads，未纳入仓库。

## 仓库与 PR

GitHub 的正式仓库为 reitowo/ring-ui。核对时没有待合并 PR；本地已快进到主分支 a9087ab（已合并的 #29）。原工作区修改通过保留的 stash 备份后恢复，5 处冲突已解决。当前整理位于 codex/remove-affectui-foundations；这些本地修改尚未提交或发布。

## 基础设计与 API

视觉参考只用于评估中性表面、轻边界、文字层级和动作分组。保留自己的 React / Base UI 实现与键盘行为。基础组合采用命名区域与 ReactNode 内容插槽：

| 组件 | 区域与内容 | 尺寸所有权 |
| --- | --- | --- |
| Page | Header、Content；title、description、actions 简写 | 页面边缘、页头到内容的间距 |
| Panel | Header、Content、Footer；title、actions、footer 简写 | 各区域独立内距，flush 内容区不添加内距 |
| Stack / Inline / Grid | children | 纵向流、行内对齐与换行、容器宽度下的分栏 |
| Table | Header、Body、Row、Head、Cell、SortButton | 表头与数据单元格内距；行内默认 XS 操作 |
| Base UI 原语 | children 或其实际支持的 render 组合接口 | 交互语义、焦点、键盘与禁用行为 |

新增 components.page、components.panel、components.table 区域 token，默认引用共享密度变量。既可全局统一，也能局部覆盖某个区域；不使用页面选择器补 padding。Button 恢复原有统一尺寸：compact / comfortable / dense 为 32 / 36 / 24px，表格行内 XS 为 24 / 28 / 18px，弹层恢复正常操作尺寸。移除旧按钮的专用动效引擎，加载图标与左右图标在 Base UI Button 上直接组合。

## 视觉比较

实际查看公开 [Data Table 页面](https://www.affectui.com/components/data-table)，深色 Clean 上下文。参考使用宽预览区、轻分隔线和集中排列的工具按钮。本地检查 Composition 及首页基础组件组合；沿用用户现有的深色 / 紫色设置。保留独立的页面内容与 API，不声称复现参考的全部外观或行为。

本地证据位于忽略目录 .logs：foundation-reference-data-table.png、foundation-composition-final.png、foundation-home-final.png。Composition 的普通按钮实测 32px，显式 sm 文字操作 28px，页面无水平溢出。剩余差异：参考是电子表格场景，本库 Composition 是消息与告警组合；本轮没有重新设计全部 144 个组件。

## 检查记录

- npm run check：组件格式、token 生成、catalog、文档、对比度、token 审计和各工作区类型检查。
- npm run build：UI、公开站点、Storybook、Workbench；144 个规范组件路由，303 个直接入口及资源产物。
- npm run test:composition：编译后的公开包消费检查；覆盖深浅主题、三种密度、区域内距、表格排序及行内按钮、弹层尺寸恢复和输入组禁用态。
- 站点检查覆盖 144 项目录、删除路由、不重复的内容筛选、主页交互、文档正文、包管理器 Tabs、搜索与键盘选择，以及 token 生成器的错误引用和嵌套作用域。
- npm pack --workspace @ringkits/ui --dry-run --json：核对发布清单没有 affect 入口或产物。

中途检查发现旧按钮默认高度与字段不一致，已恢复共享尺寸；站点检查也抓到清理时误删的 Markdown 正文渲染，已恢复并加入安装文档回归。构建仍有现有的大 chunk 提示，不影响构建退出状态。本轮未作 npm 发布或独立新工程安装验收。

最终结果：check 与完整 build 均退出 0；58 项编译消费组合检查通过（33.0s），28 项站点检查通过（54.6s），其中逐一打开了全部 144 个保留组件页。发布包清单检查通过，git diff --check 无错误，未解决合并冲突为 0。

日志：.logs/foundation-final-check.log、foundation-final-build.log、foundation-composition-final-tests.log、foundation-site-tests.log、foundation-package-files.json。最后的 token 审计覆盖 400 个文件，0 个未批准例外；158 组颜色对比通过各自阈值。Storybook 包含 147 个族、1511 个显式 story 名称（另有主题与组合检查条目）。
