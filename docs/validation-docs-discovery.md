# 分类与详情排版验证 · 2026-10-31

> 后续补测更正：参考正文为 14/22px，页首说明为 16/24px。下文的“说明/阅读 16/24”是当时不完整测量的结果，现已通过独立 documentation roles 校正。完整图库也已接入，更新验证见 [图库验证](validation-component-gallery.md)。

## 实现与证据

- 分类源为 `packages/ui/src/component-groups.json`，显式覆盖现有 267 个族，不依赖名称猜测。组件 209、屏幕 15、区块 11、插画 24、动效 8。目录支持类型、用途、搜索和 URL 状态，侧栏支持折叠、搜索、活动页和键盘。
- 包层级仍记录在 manifest 与组件开发资源。canonical 路由和导入名没有因显示标题断词而改变。新增校验拒绝未知、重复、遗漏 id；docs 检查确保每个现有组件在一个用途分组里。
- 实测参考见 `references.md`。共享 documentation tokens 提供标题 32/44、说明/阅读 16/24、二级标题 20/24、内容宽度 894、侧栏 13px。标题规则仅作用于文章自身，不能改变示例里的 Heading。
- 工作面示例与控件分开配置预览内距。原先画布两倍 inset 加 Page inset 导致舒适密度双列提前折叠，改为工作面一层画布 inset。屏幕和区块通过 collection 选择宽画布，修复此前 `affect-` 前缀 id 未命中旧字符串集合的问题。
- `DocsSidebar`、`ComponentDirectory`、`docs-data` 从主 Docs 模块拆出。移除统一强加的“使用指南”标题，保留真实文档自己的章节。未声称所有组件文档已经完整。

## 实际结果

- `npm run check` 通过：281 个文档页、16 个分组；token audit 617 文件、0 未批准项、29 个已有精确例外。
- `npm run build` 通过：UI、网站、Storybook、Workbench 和静态入口检查；548 个直接入口/资源、267 个组件页。仍有已有的大包体积提示。
- 第一次组合回归发现舒适密度的双列布局失败；修复后 14 项目录、阅读字号、深浅色/两档密度/桌面手机预览、文档检查全部通过。
- 最后一轮 45 项组合检查为 44 通过、1 失败。所有 267 个组件页逐一导航、挂载、错误边界和页面横向溢出检查通过。唯一失败是浅色 compact 的 Dialog 点击后未显示；当时同时运行会生成 token 文件的构建，可能存在热更新干扰，但没有足够证据确认原因。
- 构建结束后，四种主题/密度的同一弹窗无障碍、打开、焦点约束和 Escape 恢复测试各重复三次：12/12 通过，未复现。保留失败事实，不称最后一次大组合全部通过。
- 日志：`.logs/classification-final-check.log`、`classification-final-build.log`、`classification-final-interaction.log`、`classification-preview-recheck.log`、`classification-portal-recheck.log`。
- 视觉证据：`.logs/classification-detail-final.png`、`classification-reading-final.png`、`classification-directory-dark.png`；自动检查另保存深浅色、compact/comfortable 和 390/1440 预览图。

## 未完成与差异

这批完成共享分类和阅读尺度，完整目标仍在进行。参考的字体声明不等于实际字体完全一致；中文回退字形、页面顶栏结构、文字灰阶、章节间距、预览示例构图、完整图库缩略图和三列节奏还需继续对照。现有目录仍有大量文字卡片；不能把少量精选缩略图称作全库图库。参考八类共 71 项中有 6 项本库缺少，另列 `affect-reference-missing.json`。每个组件的 API、状态、动效、连续主题、两种表面和安装仍须逐个核验。
