# Compare 前后对比

`Compare` 将两组内容放在同一块区域，通过键盘或指针移动分隔柄。可以比较图像、表格、表单或自定义模板。

```tsx
<Compare
  before={<ExportCard version="旧版" />}
  after={<ExportCard version="新版" />}
  beforeLabel="旧版"
  afterLabel="新版"
/>
```

模板保持原宽度，比较区域随较高的一侧增长。可见的按钮、链接与输入框保留自身交互。焦点移到被部分遮住的控件时，分隔柄随之调整。传入 `aspectRatio` 可以约束比较区域。

```tsx
<Compare
  before={{ src: beforeUrl, alt: '调整前的工作区', label: '调整前' }}
  after={{ src: afterUrl, alt: '调整后的工作区', label: '调整后' }}
  position={position}
  onPositionChange={setPosition}
  orientation="horizontal"
/>
```

| 能力 | 契约 |
| --- | --- |
| 对比内容 | `before` 与 `after` 支持图像对象（`src`、`alt`、可选标签和受控 loading/error）或任意 ReactNode 面板。 |
| 比例状态 | `position` / `onPositionChange` 控制对比前图层占比，范围固定为 0–100；`defaultPosition` 提供非受控初值，非法数值会归一到边界。 |
| 方向 | `horizontal` 以 x 坐标和竖向分隔柄计算比例；`vertical` 以 y 坐标和横向分隔柄计算比例。触摸行为保留与拖动轴垂直的页面滚动。 |
| 键盘 | Base UI Slider 保留 Tab、方向键、Home、End、PageUp/PageDown 与 `step` 语义；视觉柄在焦点时显示共享焦点环。 |
| 图片适配 | `objectFit` 取 `cover` 或 `contain`；图库对比默认使用 16∶9。两图共享裁剪边界。 |
| 加载与失败 | 两侧独立报告加载/失败。传入 `onRetry(side, source)` 后，失败侧在舞台下方显示稳定的重试操作。 |
| 禁用 | `disabled` 同时禁用滑杆和指针更新，并通过 `aria-disabled` 暴露状态。 |
