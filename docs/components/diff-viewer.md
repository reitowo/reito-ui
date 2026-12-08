# DiffViewer

`view="inline"` 在同一列依次展示删除和新增行。`view="split"` 将配对的前后行放在两侧。宿主传入带行号的 `hunks`，组件在配对行内强调实际变化的字符范围。

每组较长的未修改行保留两端的 `contextLines` 行，中间可展开和收起。选中自动换行后，长代码在各自列内显示。

```tsx
<DiffViewer filename="workspace.ts" hunks={changes} defaultView="split" contextLines={3} />
```
