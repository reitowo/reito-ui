# 主题参数精确输入验证

2026-11-08。参考用户提供的 tweakcn「Other」截图，只借鉴滑杆、数值输入与单位的交互关系；没有引入参考产品源码或素材。

## 改动范围

共享内部 ThemeParameter 组合现有 Slider、Base UI NumberField 与 Input。连续密度、间距、控件、文字、动效倍率和 rem 圆角使用同一套输入行；滑杆与数值框居中对齐。数值草稿可清空，失焦恢复有效值；越界值提交时收敛到允许范围，输入中的零值不会传入必须为正数的主题倍率。

站点主题菜单保留常用配色、外观和密度入口，参数编辑放在第二层。编辑区固定为紧凑密度、默认倍率与圆角，页面按实际选择实时更新，避免编辑控件随自身配置跳动。参数持久化，模板读取同一偏好；重置恢复默认。公开主题演示复用相同参数行，保留示例草稿与弹层继承行为。

此轮没有实现 HSL 变换、阴影编辑、字体家族选择或新的 tokens/组件导出流程。ThemeParameter 是内部组合，不新增公共组件族。

## 实际验证

- npm run check：通过。403 个审计文件，0 个未批准项，29 个精确例外。
- npm run build：通过，144 个组件路由；保留既有大 chunk 提示。
- Playwright：24 项通过。覆盖深浅主题、390px 窄屏、参数数值与滑杆同步、清空及越界输入、页面实际尺寸变化、编辑控件尺寸稳定、草稿保留、刷新恢复、重置、共享演示及弹层继承、减少动态效果、既有预览与尺寸检查。
- 对齐检查在同一帧读取滑杆轨道和数值输入框，避免弹层位置过渡期间先后读取坐标造成假差异。尺寸检查等待产品实际过渡结束。
- git diff --check：通过。原 Storybook 调试日志 SHA-256 保持 94754B19CDB119F494EC31A924D6BB81BB94559A9BFD41E56D3D9927962815D7。

## 视觉核对

实际检查用户现有 Tool Call 页面，深色、Violet / Graphite、密度 0.37；保留原偏好。参数弹层宽 320 CSS px、高 456px，数值与单位列对齐。截图 .logs/theme-parameters-final.png。相较参考，使用适合站点弹层的两行参数布局，未复刻参考完整工作台，也未声称完整视觉一致。

日志：.logs/theme-parameters-check.log、theme-parameters-build.log、theme-parameters-tests.log。代码未提交或发布。

## 密度区布局修订

随后用户标注主面板密度区「越来越丑了」。对照该截图及实际 Tool Call 页面，删除「高密／紧凑／舒适」辅助文字和无单位时仍保留的空白列。共享参数行改为名称与精确数值同排，连续滑杆独占下一行，数值输入使用轻边界。主面板和高级参数统一使用这一结构，组间距从共享 gap-4 收为 gap-3；主题行为与偏好保留。

用户当前深色 Violet / Graphite、密度 0.37 的实际面板为 288 × 274 CSS px。主面板和高级参数均已实际截图核对；主面板证据 .logs/theme-density-layout-final.png。参考为本次用户标注的设置弹层，仅调整其排版，未声称复刻外站。

修订后的 npm run check、npm run build 通过；24 项交互回归通过（22.0s），包含深浅色、窄屏、键盘、持久化、数值边界、示例草稿与参数布局。布局断言检查标题与数值同排、滑杆独立且占满宽度。日志为 .logs/theme-density-layout-{check,build,tests}.log。

## 粗轨道与分页对齐

按用户随后要求，为共享 Slider 增加 filled 外观，主题参数使用 24px 紧凑粗轨道与条内短手柄；高度引用 control-height-xs，圆角引用 radius-control，颜色继续读取语义色。原默认外观保留；Storybook 新增「粗轨道」示例。所有主题参数通过同一共享组合使用该外观。

页尾下一页提示的 inline-flex 行改为 flex-end 排列，使提示文字、右箭头和下一页标题均靠右。此为共享文档分页规则，覆盖组件页和普通文档页。

完整 check、build 通过；403 个 token 审计文件、0 个未批准项。24 项交互回归通过（20.8s），增加粗轨道实际高度断言，并在深浅色、两种密度、宽窄页面中测量下一页箭头与卡片右侧内边缘的对齐。日志为 .logs/filled-slider-{check,build,tests}.log。

在用户当前深色、Violet / Graphite、密度 0.37 的 Tool Call 页面核对粗滑块和分页。参考为用户本次「粗粗的 slider」要求及下一页标注截图；没有引入外站资产或复制实现。证据 .logs/filled-slider-final.png、.logs/docs-pager-right-final.png。未提交或发布。

## 手柄与尺寸单位

按用户反馈，共享 filled Slider 的可见横向手柄由 4×12 增为 12×20 CSS px，透明命中区域为 36×44px；纵向手柄按方向交换尺寸。继续使用桥接间距尺度，保留粗轨道与 Base UI 指针和键盘行为。

尺寸检查器新增 px/rem 切换：宽高标注、内外距、间隔、圆角、字号/行高及维度 token 的计算值一起换算。rem 使用当前 html 根字号，不固定按 16px 推算；非 px 计算结果（例如 normal、百分比）保留原值。悬停 token 读数显示当前作用域的 CSS 变量值，该提示不是对源 JSON 表达式的完整追溯。

完整 check、build 通过；24 项交互检查通过（20.1s）。新增从手柄可见区域外侧抓取并持续拖动的检查；尺寸单位在深浅色、宽窄页面检查，另将根字号改为 20px 验证实时换算，再恢复原值。日志 .logs/inspector-units-{check,build,tests}.log。之前单独的手柄 check/build 也通过，未用它们代替整合后的最终结果。

实际检查用户当前 Tool Call 页面：浅色、Violet / Graphite、密度 0.32。截图 .logs/slider-handle-final.png 与 .logs/inspector-rem-final.png；参考为本次用户提供的浅色 px 检查截图与手柄反馈。浏览器保留 rem 检查视图。未提交或发布。
