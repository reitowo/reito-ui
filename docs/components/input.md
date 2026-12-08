# Input 文本输入

| 需求 | Ring UI / React | PrimeVue InputText |
| --- | --- | --- |
| 读写文本 | `value`、`onChange(event)`，从 `event.currentTarget.value` 取文本 | `v-model` |
| 只设初值 | `defaultValue` | 由表单初值或模型提供 |
| 控件高度 | `controlSize="sm" / "md" / "lg"`，默认跟随密度 | `size` |
| 校验失败 | `invalid` 或 `aria-invalid`，用 `aria-describedby` 指向错误原因 | `invalid` |
| 禁用、只读 | `disabled`、`readOnly` | `disabled`、`readonly` |
| 浏览器输入行为 | `type`、`inputMode`、`autoComplete`、`maxLength`、`required`、`name` 和 `ref` 传给输入元素 | 原生输入属性 |

`size={20}` 是 HTML 的字符宽度提示。组件的显示宽度由布局控制。`Field label="工作区" htmlFor="workspace"` 可给 `<Input id="workspace" />` 配置可点击的名称。[PrimeVue InputText](https://primevue.dev/inputtext/)
