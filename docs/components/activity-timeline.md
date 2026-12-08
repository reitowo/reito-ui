# ActivityTimeline

在同一时间尺度上查看多通道活动。每条事件可以是一个时间点，也可以是一段活动。同一通道里的重叠活动会分到不同的行。

```tsx
import { ActivityTimeline } from '@ringkits/ui/complex';

<ActivityTimeline
  lanes={[{ id: 'build', label: '构建' }, { id: 'test', label: '测试' }]}
  events={[
    { id: 'compile', lane: 'build', label: '编译组件', start: 0, end: 3600 },
    { id: 'check', lane: 'test', label: '运行测试', start: 2400, end: 7200, tone: 'success' },
  ]}
  range={{ start: 0, end: 8000 }}
  onValueChange={setSelectedId}
/>
```

`start`、`end` 与 `range` 使用毫秒。默认显示相对于视窗起点的秒数，`formatTime` 可显示真实时钟。`value` 控制选中项，`renderDetails` 可替换事件详情。

左右键按时间移动焦点，Home 和 End 定位首尾，Enter 或空格选择。窄屏上的活动区可横向滚动，通道名称留在左侧。
