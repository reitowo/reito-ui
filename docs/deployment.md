# GitHub Pages 部署

`.github/workflows/pages.yml` 在 main 推送或手动触发时检查、构建并发布文档站、应用模板和 Storybook。仓库 Settings → Pages 的构建来源需设为 GitHub Actions。

- 主页：`https://reitowo.github.io/ring-ui/`
- 文档：`https://reitowo.github.io/ring-ui/docs/introduction`
- 安装：`https://reitowo.github.io/ring-ui/docs/installation`
- 主题：`https://reitowo.github.io/ring-ui/docs/theming`
- 与 AI 协作：`https://reitowo.github.io/ring-ui/docs/ai`
- [组件目录](https://reitowo.github.io/ring-ui/docs/components)
- 示例索引：`https://reitowo.github.io/ring-ui/templates`
- 工作台：`https://reitowo.github.io/ring-ui/templates/dashboard/home`
- [Button 示例、用法与源码](https://reitowo.github.io/ring-ui/docs/components/button)
- Storybook：`https://reitowo.github.io/ring-ui/storybook/`
- AI 索引：`https://reitowo.github.io/ring-ui/llms.txt`
- AI 全文：`https://reitowo.github.io/ring-ui/llms-full.txt`
- 单页 Markdown：`https://reitowo.github.io/ring-ui/docs/installation.md`

要部署指定分支，在 **Deploy website to GitHub Pages** 工作流里将 `ref` 设为分支名。这个操作会更新同一生产站点。构建为已知路径生成 HTML，并为每篇文档生成正文数据与 Markdown，所以读者可以直接打开 `/templates/dashboard/inbox` 或 `/docs/components/button`。

构建根目录是仓库根目录。Node 24.11.1，先 `npm ci`、`npm run build`，再 `npm run check`（Storybook 类型检查依赖构建生成的组件库声明）。将 `apps/storybook/storybook-static` 复制到 `apps/lab/dist/storybook`，上传 `apps/lab/dist`。

Lab 的 `VITE_BASE_PATH` 由 configure-pages 的 base_path 提供，可适配项目子路径或自定义域名。站内链接使用 Vite BASE_URL；生产默认 Storybook 地址为 BASE_URL 下的 storybook，开发仍使用 localhost:6006。需要单独托管 Storybook 时，在构建环境设置 `VITE_STORYBOOK_URL`。`llms.txt` 等绝对链接默认指向 `https://reitowo.github.io/ring-ui`，自定义域名时设置 `VITE_SITE_URL`。构建会为文档页写入带标题与 `rel=alternate` Markdown 链接的 `index.html`，并把 `llms.txt`、`llms-full.txt` 与 `/docs/**.md` 放进 `apps/lab/dist`。

GitHub Pages 发布的是构建后的公开静态内容，不发布后端或 npm 包。私有仓库需要支持私有仓库 Pages 的 GitHub 套餐；不要为了开启 Pages 自动改动源码仓库可见性。

官方说明：https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

## 本地验证

2026-09-09：在独立检出中运行 npm run check、npm run build 均通过；以 /ring-ui/ 挂载生产产物，用 Edge/Playwright 验证主页 → Lab → 首页、Storybook 深链接及 iframe 组件加载，未发现页面脚本错误或 HTTP 失败。构建仍有现有的大 chunk 提示。线上发布需先解决私有仓库套餐限制。
