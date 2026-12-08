# VirtualScroller 虚拟滚动

`VirtualScroller` 从 `@ringkits/ui/complex` 导入。列表支持固定行高和逐行测量，网格同时裁剪行列。两种模式共享加载、空态和错误重试。

## 列表

对本地数组传入 `items` 和 `renderItem`。当列表会插入、排序或删除行时，用稳定业务键实现 `getItemKey`。稀疏数据可改传 `count`、`getItem` 和 `getItemKey`，通过 `onRangeChange` 取得可见范围并由宿主加载。

```tsx
<VirtualScroller items={files} label="文件"
  getItemKey={index => files[index].id} renderItem={file => file.name} />
```

| 参数 | 类型 | 用途 |
| --- | --- | --- |
| `items` | `readonly T[]` | 完整列表。另一种输入是按索引读取的 `count/getItem/getItemKey`。 |
| `renderItem` | `(item, index) => ReactNode` | 当前行内容。 |
| `renderPlaceholder` | `(index) => ReactNode` | 暂无数据时的行占位。 |
| `overscan` | 数字 | 默认额外渲染 4 行。 |
| `dynamic` | 布尔值 | 默认关闭，开启后实际测量可变高度的行。 |
| `preserveSelection` | 布尔值 | 保留包含文本选择的行。 |
| `followOnAppend` / `initialPosition` | 布尔值 / `'start' \| 'end'` | 适合日志，原先停在末尾时才跟随新增行。 |
| `onRangeChange` | 回调 | 返回可见与已渲染的闭区间，索引从零开始。 |
| `ref` | `VirtualScrollerListHandle` | 提供 `scrollToIndex`、`scrollToEnd`、`isAtEnd`。 |

## 网格

`mode="grid"` 提供双轴虚拟化。网格根据两个可见区间渲染交集。方向键移动活动单元格，Home 和 End 定位网格首末。

```tsx
<VirtualScroller mode="grid" label="数据矩阵"
  rowCount={rows.length} columnCount={columns.length}
  getRowKey={r => rows[r].id} getColumnKey={c => columns[c].id}
  getCellKey={(r, c) => JSON.stringify([rows[r].id, columns[c].id])}
  renderCell={(r, c) => columns[c].render(rows[r])} />
```

| 参数 | 类型 | 用途 |
| --- | --- | --- |
| `rowCount` / `columnCount` | 数字 | 完整数据矩阵的行数、列数。 |
| `getRowKey` / `getColumnKey` / `getCellKey` | 回调 | 返回行、列与单元格的稳定业务键。 |
| `rowSize` / `columnSize` | 数字 | 指定固定像素尺寸，省略时读取密度 token。 |
| `overscanRows` / `overscanColumns` | 数字 | 行、列缓冲量，默认分别为 2、1。 |
| `renderCell` | `(rowIndex, columnIndex) => ReactNode` | 单元格渲染。 |
| `onRangeChange` | 回调 | 返回两轴渲染区间与可见区间。 |
| `ref` | `VirtualScrollerGridHandle` | `scrollToCell(row, column, align)` 控制两个轴。 |

两种模式都接受 `label`、`loading`、`error`、`onRetry`、`emptyMessage`、`className`、`viewportClassName`。列表和双轴网格的组织方式参考 [PrimeVue VirtualScroller](https://primevue.dev/virtualscroller/)。[查看 Storybook](http://127.0.0.1:6006/?path=/story/复杂-virtualscroller-虚拟滚动--playground)

浅色舒适密度的窄屏网格只渲染可见行列和缓冲区，保留完整的业务行列索引。Ring UI 的网格使用可聚焦的 ARIA grid，列表支持动态行高。
