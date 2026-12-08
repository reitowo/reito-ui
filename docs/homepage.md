# Ring UI 首页与公开站点

运行 `npm run dev` 后访问 `http://127.0.0.1:5173/`。组件目录是 `/docs/components`，每个组件的示例和源码位于同一篇文档，例如 `/docs/components/button`。工作台入口是 `/templates`。

共享页头提供“组件”和“工作台”两个入口。品牌链接返回首页。

首页的“浏览组件”和“开始使用”使用 Button 的 `xl` 尺寸，高度来自密度 token `control-height-xl`。

页面包括：共享导航、版本入口、居中标题与三入口、可交互工作区、基础/复杂/AI 三层导航、Graphite 主题展示、快速开始、AI 可读文档入口和页脚。

展示使用公共组件和本地示例数据。网站读写浏览器中的主题和密度偏好，变量检查器在打开时载入。

## 文档与 AI 镜像

文档 IA：介绍、安装、快速开始、主题（含 `--rui-radius` / Theme / createTheme）、与 AI 协作，以及从 `docs/` 与 skill 设计契约引入的组合、布局参考、配方和全部组件页。页面由 `apps/lab/site/docs-pipeline.ts` 在构建时生成，源文件不另维护一份平行目录。

编码助手可直接读取：

- `/llms.txt`：文档与组件索引（[llms.txt 约定](https://llmstxt.org/)）
- `/llms-full.txt`：全文
- `/docs/<页面>.md`：单页 Markdown，例如 `/docs/installation.md`、`/docs/components/button.md`

说明见 `/docs/ai`。暂不提供 MCP。

## 参考及差异

结构参考 [Base UI](https://base-ui.com/) 与 [affectUI](https://www.affectui.com/) 的公开站点：居中主标题、文档 / 组件 / 安装入口、组件库网格与详情、文档侧栏。本库保留 Graphite 语义 tokens、中文文案和紧凑桌面组件，不是像素复制。

已检查本地深浅色 1440px 和 390px。移动导航单独成行，工作台与内容分栏自然堆叠；样式均通过共享 token 审计。

主题嵌套与弹层的样式规则见[主题指南](theme-guide.md)。

## 验证入口

`tests/home.spec.ts` 验证首页交互与导航。`tests/docs-site.spec.ts` 验证文档导航、单页正文、Markdown 镜像和 LLM 索引。

Storybook 地址由 `VITE_STORYBOOK_URL` 配置，本地默认 `http://127.0.0.1:6006`。AI 文档里的绝对链接在生产使用 `https://reitowo.github.io/ring-ui`（可用 `VITE_SITE_URL` 覆盖）。
