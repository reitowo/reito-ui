# 设置页布局

偏好设置、账户信息、工作区与项目配置页适合做成清晰可读的设置分组列表，而不是把每个选项塞进单独卡片或做成多步向导。

- 在分栏工作台中，设置分组直接放进工作区主区域。
- 独立页面中，将多个 `SettingsSection` 放入 `Page inset` 或 `Stack inset` 即可。

## 结构分工

| 层级 | 组件 | 用途说明 |
| --- | --- | --- |
| 页面外框 | `Stack inset gap="section"` | 持有页面四周留白以及各个设置分组之间的间隔 |
| 页头 | `PageHeader` | 显示设置页名称、一句话介绍及必要全局动作；父级容器已有标题时可省去 |
| 设置分组 | `SettingsSection` | 每个主题一个分组，默认 `variant="outlined"`；如果外层已有边框面板，改用 `variant="plain"` |
| 设置条目 | `SettingsRow` | `horizontal` 默认对齐开关或下拉选择；输入文字、多行备注与单选组使用 `orientation="vertical"` |

只读事实（如项目 ID、当前套餐、所属区域）请直接使用纯文本行展示，不要做成禁用状态的输入框。

## 完整示例

```tsx
import { useId, useState } from 'react';
import { Input, PageHeader, Stack, Switch } from '@ringkits/ui/basic';
import { SettingsRow, SettingsSection } from '@ringkits/ui/complex';

export function WorkspaceSettings() {
  const nameId = useId();
  const syncId = useId();
  const [name, setName] = useState('我的工作区');
  const [sync, setSync] = useState(true);

  return (
    <Stack inset gap="section">
      <PageHeader title="工作区设置" description="这里的变更会同步应用到所有成员。" />

      <SettingsSection title="通用">
        <SettingsRow
          label="工作区名称"
          description="展示在侧栏顶部导航中"
          htmlFor={nameId}
          orientation="vertical"
        >
          <Input id={nameId} value={name} onChange={(event) => setName(event.target.value)} />
        </SettingsRow>

        <SettingsRow label="云端同步" description="在多台设备间保留未提交草稿" htmlFor={syncId}>
          <Switch id={syncId} checked={sync} onCheckedChange={setSync} />
        </SettingsRow>
      </SettingsSection>
    </Stack>
  );
}
```

## 常见误区对照

| 常见误区 | 推荐写法 |
| --- | --- |
| 每个设置项单独包一张 `Card` | 将相关设置行放进同一个 `SettingsSection` |
| 在带边框 `Panel` 中套默认边框的 `SettingsSection` | 为内层的 `SettingsSection` 加上 `variant="plain"` |
| 在水平设置行强行写窄宽度来摆输入框 | 文本输入框设置 `orientation="vertical"` |
| 自己手写 `<span>` 标签再额外写 `aria-label` | 传入 `SettingsRow` 的 `label` 与 `htmlFor` 自动关联 |
| 用禁用的输入框展示只读编号或套餐名 | 直接作为带标签的只读文本行呈现 |
| 在业务设置页里盲目加字体或密度滑块 | 仅在产品明确需要用户自行调节界面密度时提供 |
