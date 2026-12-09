# 焦点与状态

## 焦点放在哪里

| 场景 | 做法 |
| --- | --- |
| 独立按钮或链接 | 可用空间足够时，将焦点标记画在外侧，并跟随控件轮廓。 |
| 滚动区、菜单行和并排选项 | 让标记留在活动项的边界以内，保证邻近项和裁切边缘可辨。 |
| 组合输入 | 输入获得键盘焦点时，由外壳显示焦点。清除等独立操作仍有自己的焦点。 |
| 校验错误 | 用错误说明和边界表达校验结果，同时保留键盘定位。 |

共享焦点以 `--rui-focus` 与 `--rui-focus-width` 表达。选中和按下属于控件状态，随使用者操作保留。焦点表示键盘当前所在的位置。

## 键盘检查

Tab 进入各控件，方向键移动菜单、标签和列表的活动项。按 Escape 关闭菜单后，焦点回到触发按钮。启用系统的减弱动态效果时，交互顺序保持可用。

[Input Group](/docs/components/input-group) · [Dropdown Menu](/docs/components/dropdown-menu) · [Tabs](/docs/components/tabs) · [Listbox](/docs/components/listbox)
