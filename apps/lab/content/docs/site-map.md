---
title: 页面与功能树
description: 站点页面结构、组件目录、应用模板、主题能力与 Markdown 文档入口总览。
---

# 页面与功能树

## 文档导航

| 入口 | 页面 | 说明 |
| --- | --- | --- |
| [首页](/) | 站点概览 | 查看安装命令、核心组件示例与主题展示入口 |
| [介绍](/docs/introduction) | 快速认识 | 了解三层包入口与设计原则 |
| [安装](/docs/installation) | 包接入 | 安装组件库、样式表与字体依赖 |
| [快速开始](/docs/getting-started) | 首个页面 | 使用主题包和基础组件写出第一个页面 |
| [主题](/docs/theming) | 配色与尺度 | 调整主色、底色、表面风格、密度与全局圆角 |
| [与 AI 协作](/docs/ai) | 辅助开发 | 使用 Markdown 镜像与规则文件辅助生成界面 |
| [设计系统](/docs/design-language) | 设计规则 | 查看[颜色与表面](/docs/design-language/surfaces)、[尺度与圆角](/docs/design-language/geometry)及[焦点与状态](/docs/design-language/focus) |

## 指南与配方

| 分组 | 页面 | 说明 |
| --- | --- | --- |
| 指南 | [页面组合](/docs/composition) | 页面边距归属、区域拆分与默认控件高度 |
| 指南 | [设计契约](/docs/design-contract) | 常见界面骨架、控件选型与文字层级约定 |
| 指南 | [工作台布局](/docs/layouts/dashboard) | 带侧栏应用的外壳结构与滚动区域划分 |
| 指南 | [设置页布局](/docs/layouts/settings) | 分组、标签行与表单验证组合规范 |
| 配方 | [工作台配方](/docs/recipes/dashboard-workspace) | 任务列表、详情检查器、搜索与表格组合范例 |
| 配方 | [内容工作面](/docs/recipes/content-workspace) | 文档列表、正文阅读与同步目录组合范例 |
| 配方 | [动态条件表单](/docs/recipes/dynamic-form) | 条件显隐字段的校验与隐藏值处理模式 |

## 组件库与模板

| 类型 | 地址 | 说明 |
| --- | --- | --- |
| [组件目录](/docs/components) | `/docs/components` | 按用途分类检索组件，支持关键词筛选 |
| 组件详情 | `/docs/components/:id` | 聚合交互预览、源码切换、使用说明与 API 属性表 |
| [工作台模板](/templates/dashboard/home) | `/templates/dashboard/*` | 展示概览、收件箱、客户列表与设置页完整组合 |
| [对话模板](/templates/chat) | `/templates/chat` | 展示会话列表、输入区与多条消息流排版 |
| [落地页模板](/templates/landing) | `/templates/landing` | 展示产品介绍、方案对比与常见问答排版 |

> 所有模板中的通知、回复、成员和订阅数据均为本地浏览器演示状态，不连接真实后端或发出外部请求。

## 文档镜像与索引

每篇网页文档都对应一份纯文本 Markdown 版本，供编码工具直接读取，两者共用同一份源文件：

| 地址 | 用途 |
| --- | --- |
| `/llms.txt` | 整站文档、配方与组件的简洁目录索引 |
| `/llms-full.txt` | 整站文档与组件参考合集全文 |
| `/docs/<页面>.md` | 指定指南或配方页面的 Markdown 原文 |
| `/docs/components/<id>.md` | 指定组件页面的 Markdown 原文 |
