# Toast

`ToastProvider` 提供通知区域和管理器，内容可以浮在窗口上，也可通过 `inline` 放在一个已定位的容器内。

```tsx
<ToastProvider position="top-center" duration={4500} visibleToasts={3} historyLimit={12}>
  <Workspace />
</ToastProvider>
```

同一区域内的旧通知收在前一条后方，鼠标悬停或键盘焦点进入时展开。`expand` 始终展示可见通知，`gap` 与 `offset` 可调整间距，`closeButton` 控制关闭按钮。`duration={Infinity}` 保留通知直到关闭。

`useToastManager<ToastPresentation>()` 的 `data` 支持自定义 `icon` 和 `action`。操作按钮默认执行后关闭通知，可在回调中 `preventDefault()` 保留通知。`update` 和 `promise` 可在原位把进行中的通知替换成结果。`useToastHistory()` 返回该区域保存的最近通知。
