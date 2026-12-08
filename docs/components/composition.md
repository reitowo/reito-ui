# Composition

用 Page、Panel、Stack、Inline 和 Grid 组织工作面。间距和布局由这些组件持有，表单与记录使用各自的公共组件。

## 适合什么场景

- 页面同时包含查询、记录和辅助信息，需要清楚的主次区域。
- 同一套内容要放进不同宽度的工作区，并自动换行。
- 希望调整主题和密度时，页头、控件和面板保持一致。

## 从一个页面开始

```tsx
import { Page, Panel, Grid, Input, Button, Field, FieldLabel } from '@ringkits/ui/basic';

export function SearchPage() {
  return (
    <Page title="消息工作台" description="查询消息、查看上下文并跟进处理。">
      <Panel title="筛选消息">
        <Field>
          <FieldLabel htmlFor="message-query">消息内容</FieldLabel>
          <Input id="message-query" />
        </Field>
        <Button>查询</Button>
      </Panel>
      <Grid minColumnWidth="xs">
        <Panel title="消息记录">记录放在这里。</Panel>
        <Panel title="最近告警">辅助信息放在这里。</Panel>
      </Grid>
    </Page>
  );
}
```

## 区域如何配合

Page 管页头到内容的距离。Panel 管一层内容内距；表格、ItemGroup 和 Empty 已有自己的内距时，使用 `flush`。Inline 排列并换行操作或字段，Grid 根据可用宽度决定列数。

不要给每段正文再加面板。只有具备独立标题、操作或状态的区域才需要 Panel。完整的导航、侧栏和主区域使用 Dashboard 组合，见[页面组合与默认主题](../composition.md)。

## 试用预览

上方可以输入消息内容、切换范围并查询，反馈只保存在当前示例。用工具栏切换窄屏，检查字段和区域如何换行；重置可以恢复初始状态。
