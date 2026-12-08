# Combobox 可搜索选择

从 `@ringkits/ui/basic` 导入 `Combobox` 与 `ComboboxOption`。传入 `options` 选择本地数据，或传 `loadOptions` 让宿主根据输入加载。加上 `multiple` 即可选择多项。

| 数据与选择 | 用法 | 值 |
| --- | --- | --- |
| 本地单选 | `<Combobox label="项目" options={projects} />` | 单个选项值 |
| 本地多选 | `<Combobox label="标签" options={tags} multiple />` | 选项值数组 |
| 远程单选 | `<Combobox label="项目" loadOptions={search} />` | 单个选项值 |
| 远程多选 | `<Combobox label="成员" loadOptions={search} multiple />` | 选项值数组 |

用 `value` 和 `onValueChange` 管理受控选择，或用 `defaultValue` 初始化。选项使用稳定的 `value`、可读的 `label` 和可选的 `disabled`。异步查询把 `AbortSignal` 传给加载函数。

```tsx
<Combobox label="负责人" multiple value={owners} onValueChange={setOwners}
  loadOptions={(query, { signal }) => searchMembers(query, signal)} />
```

多选模式提供标签移除以及可选的创建、批量选择和虚拟窗口。远程多选可通过 `loadMoreOptions` 追加后续结果。搜索文本和已选项分别保存。表单提交传入 `name`。
