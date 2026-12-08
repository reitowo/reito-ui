import { CodeBlock } from './code-block.js';
import { MarkdownContent } from './markdown-content.js';

export function CodeBlockDemo() {
  return (
    <CodeBlock
      filename="workspace.ts"
      language="typescript"
      lineNumbers
      highlightLines={[3]}
      code={'export const workspace = {\n  name: "个人工作区",\n  density: "compact",\n};'}
    />
  );
}
export function MarkdownContentDemo() {
  return (
    <MarkdownContent
      references={[
        { id: 'gfm', title: 'GitHub Flavored Markdown', href: 'https://github.github.com/gfm/' },
      ]}
      codeBlockOptions={{ lineNumbers: true }}
      value={
        '## 组件验收\n\n预览支持 **GitHub Flavored Markdown**。[1](#cite-gfm)\n\n- 检查窄宽度\n- 保留语义结构\n\n```ts title="workspace.ts" {1}\nexport const density = 0.63;\n```'
      }
    />
  );
}
export const contentCatalog = [
  {
    id: 'code-block',
    name: 'CodeBlock',
    description: '代码高亮、行号与复制。',
    component: CodeBlockDemo,
  },
  {
    id: 'markdown-content',
    name: 'MarkdownContent',
    description: '显示 Markdown 文档、GFM 表格与流式内容。',
    component: MarkdownContentDemo,
  },
];
