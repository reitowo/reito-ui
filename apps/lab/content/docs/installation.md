---
title: 安装
description: 安装 @ringkits/ui 与 @ringkits/tokens，引入样式并设置主题根。
---

# 安装

Ring UI 由两个必须同版本安装的包组成：`@ringkits/ui`（组件）与 `@ringkits/tokens`（设计变量）。包面向 React 19 / ESM，带 TypeScript 声明和已编译 CSS。

## 从 npm 安装

```bash
npm install @ringkits/ui @ringkits/tokens
```

npm 上发布的是对应 tag 的稳定版本，包含 `Page`、`Panel`、`Stack`、`Terminal` 等页面与终端积木，以及 `Theme`、`createTheme`、`surfaceStyle`（含 `tactile`）与 `radius` 能力。如需从当前仓库源码本地打包验证，可按下文构建安装包。

## 从源码打包本地版本

```bash
git clone https://github.com/reitowo/reito-ui.git
cd ring-ui
npm ci
npm run pack:library
```

命令在 `artifacts/` 下生成版本一致的 `ringkits-tokens-<version>.tgz` 与 `ringkits-ui-<version>.tgz`，在你的项目中一起安装：

```bash
npm install ../ring-ui/artifacts/ringkits-tokens-0.7.0.tgz ../ring-ui/artifacts/ringkits-ui-0.7.0.tgz
```

## 通过 shadcn Registry 拷贝源码

在已配置 Tailwind 4 和 `@/` 路径别名的项目里，将以下 registry 合并到 `components.json`。

```json
{
  "registries": {
    "@ringkits": "{{SITE_URL}}/r/{name}.json"
  }
}
```

添加按钮组时，CLI 会一起安装 Button、菜单和所需样式。

```bash
npx shadcn@latest add @ringkits/button-group
```

从 `@/components/ui/button-group` 导入 `ButtonGroup`，并在全局 CSS 中引入生成的 `./styles/ring-ui/index.css`。

## 引入样式

在应用入口按顺序引入一次：

```tsx
import '@ringkits/tokens/css';
import '@ringkits/ui/styles.css';
```

组件 CSS 已经编译，包含 Tailwind Preflight 与 Inter Variable 字体。消费工程不需要 shadcn CLI、Tailwind 插件或额外字体规则就能显示组件。

## 设置主题根

用一个根 Provider 包住应用。它负责 html 上的主题、密度和语义变量，弹层与页面背景都会跟随：

```tsx
import { RingThemeProvider } from '@ringkits/ui/basic';

export function Root() {
  return (
    <RingThemeProvider root mode="system">
      <App />
    </RingThemeProvider>
  );
}
```

不使用 Provider 的纯静态页面，可以直接在 `<html>` 上设置 `data-theme="dark" data-density="compact"`。

## 与 Tailwind 4 一起使用（可选）

如果你的应用本身使用 Tailwind 4，并希望在自己的代码中使用 `bg-background`、`text-muted-foreground` 等语义 utility，在主 CSS 中导入桥接：

```css
@import 'tailwindcss';
@import '@ringkits/tokens/tailwind';
```

组件外观仍由 `@ringkits/ui/styles.css` 提供，不需要重新扫描 `node_modules`。

## 版本要求

- `@ringkits/ui` 与 `@ringkits/tokens` 的版本必须完全一致。
- React 19、ESM 构建工具（Vite、Next.js 等）。
- 目标是支持 CSS `light-dark()`、`color-mix()` 与 `:where()` 的现代浏览器。

下一步：[快速开始](/docs/getting-started)。
