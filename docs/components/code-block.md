# CodeBlock

显示和复制源码，适用于工具结果、代码产物和文档示例。显示内容与复制结果保持原始文本，高亮失败时保留纯文本。

## 文档中的完整示例

```tsx
import { CodeBlock } from '@ringkits/ui/content';

<CodeBlock
  language="tsx"
  filename="example.tsx"
  code={source}
  maxHeight="none"
/>
```

`maxHeight="none"` 让代码随文档展开。默认限制代码视口的高度，适用于会话和产物；传入数字可指定像素高度。长行仍可横向滚动，不会自动改写源代码。

## 外观与复制

`variant="default"` 包含文件名和复制工具栏；`embedded` 用于已有容器中的代码；`inline` 用于紧凑轨迹行。`command` 用于单行安装或终端命令，保留工具栏并使用较紧的命令行高。避免给同一产物重复添加多层边界和内距。

`header` 可替换工具栏左侧的文件名，例如放置包管理器选择。宿主管理选项和 `code`，复制始终使用当前 `code`；选择器不会执行命令。字号、代码行高、内距和工具栏高度由 `components.code-block` 角色定义，跟随主题密度和连续尺度。

`copyable={false}` 隐藏复制操作；`onCopy` 可由宿主接管，未提供时使用系统剪贴板。复制进行中会禁用重复操作，失败时提供可读错误信息。

`lineNumbers` 在普通代码视口左侧显示行号，横向滚动时行号留在视口内。`highlightLines={[2, 4]}` 标记从 1 开始计数的源码行。`wrap` 在长行处换行，复制仍使用原始文本。

## 属性

| 属性 | 类型 | 默认值 | 用途 |
| --- | --- | --- | --- |
| `code` | `string` | 必填 | 原始源码 |
| `language` | `string` | `'text'` | 高亮语言 |
| `filename` | `string` | — | 文件名及代码区名称 |
| `variant` | `'default' \| 'embedded' \| 'inline' \| 'command'` | `'default'` | 组合方式 |
| `header` | `ReactNode` | — | 自定义工具栏左侧；复制仍针对当前源码 |
| `lineNumbers` | `boolean` | `false` | 默认和嵌入视口的可视行号；紧凑轨迹行省略 |
| `highlightLines` | `readonly number[]` | — | 从 1 开始标记源码行 |
| `wrap` | `boolean` | `false` | 视口内换行 |
| `copyable` | `boolean` | `true` | 是否允许复制 |
| `onCopy` | `(code: string) => void \| Promise<void>` | 系统剪贴板 | 宿主复制处理 |
| `maxHeight` | `number \| string` | 默认视口上限 | 像素值、CSS 高度或 `none` |
| `className` | `string` | — | 外层布局扩展 |
