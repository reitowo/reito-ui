# InputNumber 数字输入

用 `InputNumber` 创建带步进按钮的数字输入，原有导出 `NumberField` 使用同一实现。`min`、`max`、`step` 决定可输入范围和按钮步长。`format` 接受 Intl.NumberFormat 选项，`locale` 决定数字解析和显示。

```tsx
<InputNumber label="并发任务数" defaultValue={2} min={1} max={8} step={1} />
```
