import { useState } from 'react';
import { RichTextEditor } from './rich-text-editor.js';

const initialValue =
  '# 组件说明\n\n这是一份由 **Tiptap 文档模型**驱动的本地 Markdown 草稿。\n\n- [ ] 检查任务列表\n- [x] 输出由宿主持有';

export function RichTextEditorDemo() {
  const [value, setValue] = useState(initialValue);
  return (
    <div className="space-y-[var(--rui-content-gap)]">
      <RichTextEditor
        format="markdown"
        value={value}
        onValueChange={(next) => setValue(String(next))}
        label="组件说明"
        description="本地受控 Markdown；输入 / 或 @，悬停块可重排，也可插入图片地址。"
        mentionItems={[
          { id: 'ring', label: 'Ring', description: '设计系统维护者' },
          { id: 'lin', label: 'Lin', description: '组件工程' },
        ]}
      />
      <p role="status" className="text-xs text-muted-foreground">
        宿主值：{value.length} 个字符
      </p>
    </div>
  );
}
