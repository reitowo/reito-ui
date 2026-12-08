# Select 选择器

`SelectInput` 接受带有 `value` 和 `label` 的选项数组。`value` 支持字符串或数字，`onValueChange` 返回选项的原始值。

| 属性 | 行为 |
| --- | --- |
| `filter`、`filterLabel` | 打开后聚焦筛选框，方向键进入结果，Enter 选择，Escape 关闭 |
| `showClear`、`clearLabel` | 在菜单内提供清除动作，清除时回调收到 null |
| `options[].group` | 使用标题分组显示选项 |
| `options[].textValue` | 为自定义标签提供可搜索文本 |
| `loading`、`emptyMessage` | 展示加载或筛选无匹配时的反馈 |
| `disabled`、`readOnly`、`required`、`name` | 配置表单行为，单个选项也可设置 `disabled` |

远程搜索与虚拟化多选见 [Combobox](combobox.md)。[PrimeVue Select](https://primevue.dev/select/)
