# OrderList 排序列表

OrderList 用稳定 ID 数组表示业务顺序，适合任务、字段和步骤的手动排序。

```tsx
<OrderList items={items} order={order} onOrderChange={setOrder} selected={selected} onSelectedChange={setSelected} />
```

order / defaultOrder 会去重、忽略未知 ID，并把 items 中遗漏的项目按输入顺序补到末尾。onOrderChange 同时返回 move 与 moved，供宿主保存或回滚。disabled 项保持位置，并作为按钮、键盘和拖放都不可跨越的边界。

空格或 Enter 选择活动项，方向键移动焦点。Shift 加方向键扩展选择，Ctrl 或 Cmd 加 A 选择全部可用结果。Alt 加方向键移动一格，Alt 加 Home 或 End 置顶或置底。侧边按钮执行相同动作。

`draggable` 启用同一分段内的拖放。拖动选中项时，该分段内选中的可见项目一起移动。`filter` 启用筛选，当前可见项在原有位置间重排，隐藏的项目和禁用边界保持原位。可通过 `searchText` 指定自定义内容的搜索文本，`renderItem` 接收项目、原始位置及选择状态。`readOnly` 与 `disabled` 都禁止排序。

参考 [PrimeVue OrderList](https://primevue.dev/orderlist/) 和 [PrimeReact OrderList](https://primereact.dev/docs/styled/components/orderlist)。

[Storybook 参数调试](http://127.0.0.1:6006/?path=/story/复杂-orderlist-排序列表--playground) 可在同一 Canvas 中调整顺序、选择、拖放和状态。
