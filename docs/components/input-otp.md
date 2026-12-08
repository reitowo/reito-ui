# InputOtp 验证码输入

```tsx
<InputOtp length={6} integerOnly aria-label="短信验证码" onComplete={verify} />
```

| 属性 | 行为 |
| --- | --- |
| `length` | 格数，默认 6 |
| `integerOnly` | 限制为数字并请求数字键盘 |
| `mask` | 已填格显示圆点 |
| `invalid`、`disabled` | 标记校验失败或禁用输入 |
| `value`、`onChange(value)` | 受控字符串 |
| `onComplete(value)` | 填满时回调，输入和粘贴使用同一入口 |

底层保留一个支持自动填充的输入元素。自定义分组可组合 `InputOTP`、`InputOTPGroup` 和 `InputOTPSlot`。[PrimeVue InputOtp](https://primevue.dev/inputotp/)
