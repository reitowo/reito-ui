# 原生控件清理 · 2026-11-10

## 范围与实现

先前仅清理 details / summary，未覆盖其他交互控件。本轮扫描 library、Lab、Workbench 与 Storybook，补齐按钮、输入、单选、滑杆和任务框。

- 初始主源码扫描记录在 .logs/native-controls-inventory.txt：21 处 button、22 处 input、1 处 textarea、1 处 select、1 处 option；Storybook 另有表单按钮。
- 导航/条目/轮播指示器/色板/缩略图/提及选项使用 Base UI Button，保留各 slot 的 token 布局、ARIA 角色和现有几何。普通动作继续使用 Ring Button。
- 日期与时间分段、标签输入使用 Base UI Input；CommandSearch 直接使用已有 CommandInput，移除额外原生 asChild 输入。
- Rating 使用 Base UI RadioGroup / Radio，保持半星、四分之一星、键盘、只读、清除、表单值。
- ImageCompare 使用 Base UI Slider，保留手势比例、键盘边界、精细步进与可见焦点。布局无改变；隐藏 thumb 有 token 尺寸，避免无几何导致辅助控件不可达。
- Markdown 任务项使用共享 Checkbox，任务列表 CSS 对齐新 slot。
- 文件与隐藏表单值收口至内部 FileInput / HiddenInput。底层仅保留 primitives/textarea.tsx 的 textarea，以及 primitives/form-input.tsx 的文件/隐藏 input。这些不是产品页面绕过共享组件的入口。
- 删除 NativeSelect 源码、Storybook、目录、构建入口与 @ringkits/ui/native 包入口；公开目录变为 143 族：基础 75、复杂 44、AI 24。使用方应改用 Select / SelectInput；移除路由显示不存在页面，没有兼容重定向。
- check-design 通过 TypeScript AST 禁止新裸交互 JSX，只有上述两份精确底层实现可用。代码展示字符串仍作为内容处理。

## 验证

- npm run check 通过；语义 tokens、源码策略、格式、文档、目录同步与四个 workspace 类型检查通过。
- npm run build 通过：143 个组件路由、301 个直接入口及资源；既有 chunk 大小提示保留。
- 256 项相关交互用例已验证通过。初轮 244 通过、12 失败；修复问题后定向重跑 26 项全部通过，覆盖这 12 个失败项及相邻行为。
- 覆盖 Rating、ImageCompare、InputTags、InputDate、InputTime、CommandSearch、MarkdownContent、FileUpload、Cascader、Carousel、ImageGallery、ResourceList、ResourceView、ColorPicker、Composer、附件、公开入口和侧栏。包含双主题/双密度、键盘、指针、中文 IME、禁用、错误、清除、表单提交、窄屏和辅助扫描。
- 发现并修复 Composer 的延迟 rAF 光标恢复竞态：改在文本提交后的 layout effect 定位，用户继续编辑时清除过期请求。相关提及/命令/IME 用例重跑通过。
- 其余失败为测试时序：颜色弹层在透明度过渡中被扫描，以及 Storybook 自动 axe 与手动扫描重叠。等待弹层完全可见，并串行重试“axe already running”状态；未关闭规则或跳过辅助扫描。
- 初次静态 Storybook Python 服务出现模块获取失败，最终使用 Vite preview；随后烟雾 7 项通过。
- 日志：.logs/native-controls-check.log、native-controls-build.log、native-controls-smoke.log、native-controls-tests.log、native-controls-retest.log。
- debug-storybook.log SHA256 保持 94754B19CDB119F494EC31A924D6BB81BB94559A9BFD41E56D3D9927962815D7。

## 视觉证据

参考当前站点原有评分布局及用户提交的紧凑评分/任务框截图。本轮保持原创 tokens 和组件几何，以行为原语替换为主；不复制外部页面代码。实际在浏览器检查浅色 Violet / Graphite、密度 0.32 的 Rating：选择 5 星成功，标题、星形、清除按钮与读数仍稳定；截图 .logs/native-controls-rating.png。双主题/双密度的窄屏截图和 axe 结果由相关交互用例生成。静态截图不证明所有交互；行为结论依据实际用例。
