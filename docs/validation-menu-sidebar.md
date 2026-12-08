# 菜单与侧栏验证 · 2026-11-10

## 修改

- 共享菜单增加 popup-padding-x / popup-padding-y。横向默认 0，纵向继承原 popup-padding；分隔线横向 inset 为 0。DropdownMenu、ContextMenu、Menubar、Select、Combobox、Command 共用。Command 搜索框保留自身内距。
- 侧栏依次为基础组件 76、复杂组件 44、AI 组件 24，组内保留用途分类，当前组件所在层自动展开，搜索打开所有匹配分组。
- 文档导航、变量详情、Chart 数据表、DisclosureTree 全部使用共享 Base UI Collapsible。默认通过 --collapsible-panel-height 与 motion tokens 进行真实高度过渡。keepMounted 隐藏后的导航链接不进入键盘顺序。
- 移除源码内全部原生 details/summary；AGENTS 明确共享原语要求，check-design 拒绝后续引入。

## 实际验证

- npm run tokens:build、npm run catalog:build 成功。
- npm run check 成功：403 文件 token 审计，0 未批准项、29 项精确例外；格式、源码策略、类型和文档检查通过。
- npm run build 成功：144 个组件路由、303 个直接入口及资源。保留既有 bundle 大小警告。
- 19 项当前范围检查通过：用途过滤与移动导航 4，菜单双主题/双密度 4，侧栏动画与搜索定位 2，目录与图表 1，行焦点 4，工作区目录键盘/拖动 4。
- 初次测试中菜单旧字体断言（13px）与当前 Menu token（14px）不符、侧栏测试在页面挂载前读取，以及 reduced-motion 全局技术值 0.01ms 与精确 0s 断言不符。更新陈旧断言及挂载等待后，对失败项重跑通过。未修改产品参数来迁就测试。
- 相关回归 25 项通过：主题参数数值/拖动、弹层继承、密度持久化、减少动态效果、预览尺寸与 px/rem、资源操作。
- 日志：.logs/menu-sidebar-check.log、menu-sidebar-build.log、menu-sidebar-tests.log、menu-sidebar-retest.log、menu-sidebar-final-tests.log、menu-sidebar-regression.log。
- debug-storybook.log SHA256 保持 94754B19CDB119F494EC31A924D6BB81BB94559A9BFD41E56D3D9927962815D7。

## 视觉比较

参考实际检查的 affectUI 侧栏、用户提交的浅色 Tool Call 页面与深色菜单裁图。最终在现有浏览器 Tool Call 页查看，浅色 Violet / Graphite、连续密度 0.32，保留用户主题设置。

- .logs/menu-sidebar-final.png：基础与复杂组位于 AI 之前，AI 当前分组展开，当前项为中性高亮。
- .logs/menu-edge-final.png：共享颜色菜单左右无外层 padding，文字仍保留内距，勾选可见。
- affectUI 参考为深色、240ms Grid 过渡；本库保留自身浅色表面与 motion token 默认 150ms，并使用 Base UI 高度过渡。这里只借鉴交互原则，没有复制其代码、字体、资产或像素外观。
- 动画中间帧高度、快速反向切换和 reduced-motion 均有交互断言；截图仅展示最终静态布局。
