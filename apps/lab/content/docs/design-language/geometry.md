# 尺度与圆角

## 密度

`RingThemeProvider` 的 `density` 可取 0 到 1。控件高度、面板内距及行距在三个锚点之间连续变化。

界面控件默认使用 13px 字体，代码与 API 类型共用等宽字体。需要独立调整文字大小、间距或控件尺寸时，可以设置 `scale`。

| 密度 | 位置 | 默认控件高度 | 通用内容内距 |
| --- | ---: | ---: | ---: |
| 紧密 | 0% | 24px | 8px |
| 紧凑 | 50% | 32px | 12px |
| 舒适 | 100% | 36px | 16px |

## 圆角关系

在默认主题下，`--rui-radius` 为 4px，控件使用 `--rui-radius-control`，普通容器使用 `--rui-radius-surface`。同心嵌套时，内层圆角等于外圆角减去实际间距与边框，最低为 0。并排组合的连接处用直角，外侧保留控件圆角。

[Button Group](/docs/components/button-group) · [Card](/docs/components/card) · [Listbox](/docs/components/listbox) · [页面组合](/docs/composition)
