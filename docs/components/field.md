# Field 表单字段

```tsx
<Field label="项目名称" htmlFor="project-name">
  <Input id="project-name" name="name" />
</Field>
```

标签会聚焦 `htmlFor` 指向的控件。自定义排版可使用 `FieldLabel`、`FieldDescription` 和 `FieldError`。多个输入组成一组时，使用 `FieldSet` 和 `FieldLegend`。
