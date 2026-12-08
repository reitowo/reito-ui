# Ring UI 0.7.0

应用搭建入口：[页面组合与默认主题](docs/composition.md) · [可安装 skill](skills/ring-ui/SKILL.md)。

基于 **shadcn/ui + Base UI + Tailwind CSS 4** 的个人 React 组件库。以 Cursor 的紧凑工作界面为主要方向，分为基础控件、复杂组件和内容展示三个公共入口；组件目录按用途与内容类型组织。提供中性深浅主题、连续密度与独立几何尺度、真实字体、Storybook 与可操作的组件例工程。

组件库提供运行时配色、统一组件文档和主题 token。表格的基础与数据模式共用 DataTable，树的选择、异步、排序和目录模式共用 Tree，列表与网格虚拟化共用 VirtualScroller。

## 打开与确认

```powershell
npm ci
npm run dev
# 另一个终端
npm run storybook
```

- [公开站点](http://127.0.0.1:5173/)：首页、[文档](http://127.0.0.1:5173/docs/introduction)、[组件库](http://127.0.0.1:5173/docs/components)，以及给编码助手的 [`/llms.txt`](http://127.0.0.1:5173/llms.txt)。
- [统一组件文档](http://127.0.0.1:5173/docs/components)：按用途查找组件家族，预览、源码、用法与确认记录在同一页。支持主题、密度、设计变量和记录导出。
- 本机开发服务提供逐项预览、跨库对照和评审备注。[打开组件评审](http://127.0.0.1:5173/docs/components/button#review)
- [模板](http://127.0.0.1:5173/templates)：Dashboard、Chat、Landing。完整页面与功能树见 [站点结构](apps/lab/content/docs/site-map.md)。
- [Storybook](http://127.0.0.1:6006/)：各组件族以“参数调试”为入口；独立变体作为预设保留。主题与密度通过工具栏统一切换；组件文档与 Storybook 复用相同组件实现，实际 story 数量见[生成目录](apps/lab/src/catalog-manifest.json)。
- [Workbench](http://127.0.0.1:5175/)：另开终端运行 `npm run dev:workbench`，查看 Agent、文件与差异、设置三个组合工作面。消息、文件与任务均为本地示例，主题和密度保存在当前浏览器。

评审决定、备注与回复保存在工作区的 `.dev/component-review/`。运行 `npm run review:notes` 读取待处理备注，
用 `npm run review:notes -- reply <备注ID> "回复内容"` 在原备注下回复。页面打开时会自动显示回复。
用 `npm run review:notes -- state` 查看全部决定和历史记录。

在评审页切换组件库标签即可查看同一项的预览。第一次输入备注时会记住对应的库。
设置终端环境变量 `AFFECTUI_TOKEN`，或在项目根目录的 `.env.local` 中设置该值。运行 `npm run review:affect` 会从官方注册表重新下载评审表涉及的免费与 Pro 条目。全部编译成功后，本机评审页会采用新版本。[AffectUI 官方安装说明](https://www.affectui.com/docs/installation)

| 层 | 代表组件 | 公共入口 |
| --- | --- | --- |
| 基础 | Button、Avatar、Combobox、Dashboard、Panel、Toast | `@ringkits/ui/basic` |
| 复杂 | Tree、VirtualScroller、DataTable、DatePicker、TreeSelect、Form、ContentToc | `@ringkits/ui/complex` |
| 内容 | CodeBlock、MarkdownContent | `@ringkits/ui/content` |

“组件族”按使用用途统计，包含多个组合子组件，不等于命名导出数量。计数和 Storybook 链接来自生成的 [catalog manifest](apps/lab/src/catalog-manifest.json)。可 [直接打开 DiffViewer](http://127.0.0.1:5173/docs/components/diff-viewer)。见 [分层、契约和组合示例](docs/component-layering.md)。

按 Nuxt UI / PrimeReact / PrimeVue 逐项补齐的状态见 [组件补齐账本](docs/component-completion.md)。新增 [Form 表单管理](docs/components/form.md) 属于当前工作区增量，已有 0.4.1 分发包保持不变。

## 带到下一工程

```powershell
npm run pack:library
```

同时安装 `artifacts/ringkits-tokens-0.7.0.tgz` 和 `artifacts/ringkits-ui-0.7.0.tgz`，然后：

```tsx
import '@ringkits/tokens/css';
import '@ringkits/ui/styles.css';
import { Button, Input } from '@ringkits/ui/basic';
import { DataTable } from '@ringkits/ui/complex';
import { CodeBlock, MarkdownContent } from '@ringkits/ui/content';
```

在 `<html>` 设置 `data-theme="dark" data-density="compact"`。包面向 React 19 / ESM，带 TypeScript 声明和已编译 CSS；消费工程无需 shadcn CLI 或 Tailwind 构建才能显示组件。CSS 包含 Tailwind Preflight 与 Inter Variable 字体，接入现有应用时一次性加载。可运行 `npm install @ringkits/ui @ringkits/tokens` 安装最新版本；如需从源码本地打包，使用上面的 `pack:library` 方式。

### shadcn Registry 安装（拷贝源码）

如需像 shadcn / AffectUI 一样将组件源码直接复制到目标工程（依赖 `@/` 路径别名与 Tailwind v4），可运行 `npm run registry:build` 生成 `apps/lab/public/r/{name}.json`（本地开发由 `http://127.0.0.1:5173/r/{name}.json` 提供服务）：

```json
{
  "registries": {
    "@ringkits": "http://127.0.0.1:5173/r/{name}.json"
  }
}
```

```bash
npx shadcn@latest add @ringkits/button
```

并在目标工程的主 CSS 中引入一次 `@import './styles/ring-ui/index.css';`。

完整操作、Tailwind 接入、0.2 API 迁移和 0.3 → 0.4 密度变更见 [复用指南](docs/reuse-guide.md)。

设置页与弹窗可复用 [SettingsSection / SettingsRow](docs/components/settings-section.md) 的平铺分组、可点击标签和纵向控件布局。

## 工程结构

| 位置 | 职责 |
| --- | --- |
| `packages/tokens/src/tokens.json` | 唯一 token 数值来源；生成 `tokens.css` 与 Tailwind `@theme` 桥接 |
| `packages/ui/src/primitives` | 固定官方 shadcn / Base UI 基础组件及有记录的修正 |
| `packages/ui/src/basic` | 基础组件与示例目录 |
| `packages/ui/src/complex`、`packages/ui/src/content` | 组合组件、公开类型与独立示例 catalog |
| `packages/ui/src/styles.css` | 唯一共享样式入口、字体、密度、暗色变体 |
| `apps/lab`、`apps/storybook` | 统一文档 / 组件 / 模板站与开发故事 |
| `apps/workbench` | 消费公共组件的 Agent、文件与差异、设置例工程 |
| `scripts/build-catalog.mjs` | 从 catalog 和 stories 生成计数与深链；新增组件后运行 `npm run catalog:build` |
| `skills/ring-ui` | 可携带 Skill 与设计约束 |

## 来源与验证

[源码与公开样式审计](docs/research/ui-source-analysis.md)保留 Multica 固定提交、本机 Cursor 静态资源、Claude 官方公开契约的证据和边界。[shadcn 生成来源](docs/shadcn-provenance.json)记录 CLI、registry、原始/本地哈希和最小修正；[发布包第三方声明](packages/ui/THIRD_PARTY_NOTICES.md)包含实际使用的许可。

```powershell
npm run check
npm run tokens:audit
npm run build
npm run test:ui
npm run test:composition
npm run test:storybook
npm run test:storybook:controls
```

`test:ui` 启动文档站、Workbench 和构建后的 Storybook。`test:composition` 单独用编译后的公开包验证消费端。Storybook 审计使用开发服务的 6006 端口。Windows 测试默认使用 Edge。实际结果见 [验证记录](docs/validation.md)。

版本记录保留在相关文档中；[0.3 AI 目录截图](docs/images/v03-ai-dark.png)是历史界面，不代表 0.4 的当前密度。

DataTable 支持虚拟化及受控查询。数据请求、取消和持久化由宿主实现。
