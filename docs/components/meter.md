# Meter 计量与分段用量

`Meter` 支持单标量（`value`）和已知上限内的多段测量构成（`items`），例如存储、预算或分类占比。`ProgressGroup` 显示分段任务完成进度；总量无法估算时使用 `indeterminate`。

```tsx
import { Meter, ProgressGroup } from '@ringkits/ui/basic';

<Meter label="工作区存储" min={0} max={128} value={68} valueLabel="68 / 128 GB" />

<Meter
  label="工作区存储构成"
  max={128}
  items={[
    { id: 'projects', label: '项目文件', value: 42, tone: 'default' },
    { id: 'indexes', label: '本地索引', value: 18, tone: 'accent' },
    { id: 'cache', label: '缓存', value: 12, tone: 'muted' },
  ]}
  formatValue={value => `${value} GB`}
/>
```

传入 `items` 时，每段 `value` 按从零开始的量解释，负数和非有限数归零。各段相加得到总量；超过 `max` 时轨道裁切到容量边界，`valueLabel` 和 `overflowLabel` 仍应提供真实值。
