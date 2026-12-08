# DatePicker 日期选择

`DatePicker` 从 `@ringkits/ui/complex` 导入。按要收集的数据选择 `mode`。输入单日或时间时可以直接用键盘修改片段，正在选择排期时可以把日历直接放在页面中。

| 形态 | 值 | 提交流程 |
| --- | --- | --- |
| 默认或 `mode="date"` | `Date \| null` | 分段输入或弹出月历选择本地日期 |
| `mode="time"` | `TimeValue \| null` | 输入时、分及可选的秒，可配置 12/24 小时和步长 |
| `mode="datetime"` | `LocalDateTimeValue \| null` | 日期与时间均有效后形成完整值 |
| `mode="range"` | `DateRange \| undefined` | 预设、日历和直接输入修改草稿，“应用范围”确认，“取消”丢弃 |
| `mode="datetime-range"` | `DateTimeRangeValue` | 分别输入起止日期时间，校验先后顺序、边界及可选时区 |
| `inline` | 依 `mode` 为单日、多个日期或日期范围 | 内联月历立即提交选择，支持 `date`、`multiple`、`range` |

```tsx
import { useState } from 'react'
import { DatePicker, type DateRange } from '@ringkits/ui/complex'

function ReportingPeriod() {
  const [range, setRange] = useState<DateRange>()
  return <DatePicker mode="range" label="报表周期" value={range} onValueChange={setRange} />
}
```

`value` 和 `onValueChange` 用于受控表单，`defaultValue` 指定非受控初始值。单日、时间和日期时间输入支持 `readOnly`、`required`、`onValueCommit`、`name` 和 `form`，并通过 `description` 与 `error` 关联字段说明。上下方向键调整所在片段，Enter 提交，Escape 恢复已提交值。

日期输入的 `min`、`max` 和 `isDateDisabled` 同时约束手工输入与日历。范围弹层使用 `minDate`、`maxDate` 校验整个区间，`presets` 可替换或关闭快捷范围。内联日历支持 `defaultMonth`、`month`、`onMonthChange`、`captionLayout`、`numberOfMonths` 和 `disabled` 日期匹配器。内联单选设置 `required` 后，再次点击选中日会保留选择。内联区间设置 `resetOnSelect` 后，选满区间时再次点击会重新选择开始日。

`Date` 表示本地日历日。跨时区提交时，可使用 `formatLocalDate`、`formatTimeValue`、`formatLocalDateTime` 或 `serializeDateTimeRange`。日期时间区间的 `timeZone` 随数据提交，UTC 换算由业务端决定。

可在分节示例里对照内联日历与弹出选择、范围草稿和常用区间。[PrimeVue DatePicker](https://primevue.dev/datepicker/) · [AffectUI Date Range Picker](https://www.affectui.com/components/date-range-picker)
