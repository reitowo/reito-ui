# Textarea 多行输入

`resizable` 决定能否拖动下边缘调整高度。Textarea 默认开启，InputGroupTextarea 默认关闭。两者都接受 `value`、`defaultValue`、`rows`、`maxLength`、`readOnly` 和原生 textarea 的 ref。

```tsx
<Textarea aria-label="评审备注" resizable={false} maxLength={500} />
```

在支持 CSS 锚点定位的浏览器中，垂直滚动条覆盖在编辑区右侧，可拖动，出现时文字宽度保持稳定。RTL 布局将其移到左侧。强制颜色模式、不支持锚点定位的浏览器和需要横向滚动的文本由浏览器绘制滚动条。
