# 页面组合

搭建桌面应用界面时，优先从公开组件与语义变量中挑选积木，让布局组件自己管好外边距、面板内距和控件高度。常规业务页面不需要额外编写页面样式或手调对齐像素。

## 基础接入

同时安装配套的 `@ringkits/ui` 与 `@ringkits/tokens` 版本。在应用入口按顺序导入 `@ringkits/tokens/css` 和 `@ringkits/ui/styles.css`，再使用 `RingThemeProvider` 包裹根节点：

```tsx
import '@ringkits/tokens/css';
import '@ringkits/ui/styles.css';
import { RingThemeProvider } from '@ringkits/ui/basic';

export function App() {
  return (
    <RingThemeProvider root mode="dark" density="compact">
      {/* 页面内容 */}
    </RingThemeProvider>
  );
}
```

默认密度为 compact，一般产品无需强行把密度或主题切换器塞进业务导航。如需全局定制圆角或主色，可使用 `createTheme` 生成预设传入 `theme`；局部页面需要不同密度的，再用 `Theme` 包裹对应子树即可。

## 壳层结构

带侧边栏的完整桌面工作台固定遵循下面这层嵌套关系，每一层只负责自己那一段边界和滚动：

```tsx
import {
  DashboardGroup,
  DashboardNavbar,
  DashboardNavigationMenu,
  DashboardPanel,
  DashboardSidebar,
  DashboardSidebarContent,
  DashboardSidebarFooter,
  DashboardSidebarHeader,
  Page,
  Panel,
} from '@ringkits/ui/basic';

export function MessagesPage({ navigation, brand, identity, actions, table, pagination }) {
  return (
    <DashboardGroup>
      <DashboardSidebar>
        <DashboardSidebarHeader>{brand}</DashboardSidebarHeader>
        <DashboardSidebarContent>
          <DashboardNavigationMenu groups={navigation} />
        </DashboardSidebarContent>
        <DashboardSidebarFooter>{identity}</DashboardSidebarFooter>
      </DashboardSidebar>

      <DashboardPanel header={<DashboardNavbar title="消息队列" />}>
        <Page inset>
          <Page.Header title="消息队列" actions={actions} />
          <Page.Content>
            <Panel flush>
              <Panel.Header title="接纳记录" />
              <Panel.Content>{table}</Panel.Content>
              <Panel.Footer>{pagination}</Panel.Footer>
            </Panel>
          </Page.Content>
        </Page>
      </DashboardPanel>
    </DashboardGroup>
  );
}
```

| 层级 | 组件 | 负责范围 |
| --- | --- | --- |
| 工作台壳 | DashboardGroup | 占满可用宽高，协调侧栏展开与移动端切换状态 |
| 侧边栏 | DashboardSidebar | 管理桌面固定宽度、窄屏抽屉开关与导航独立滚动 |
| 主面板 | DashboardPanel、DashboardNavbar | 管理顶栏高度、唯一主滚动区与底栏 |
| 页面骨架 | Page.Header、Page.Content | 管理页面外边缘，以及页头与正文区的垂直间隔 |
| 内容分区 | Panel.Header、Panel.Content、Panel.Footer | 管理分区标题、单层内容内距与底部操作栏 |

- **内距归属明确：** 表格、列表和空状态容器自带边距，放进 Panel 时加 `flush` 即可，不要重复套外层 padding；普通文本或状态提示放回默认 `flush={false}` 区域或页脚区。
- **独立错误提示：** 操作失败时用 `Text tone="danger"` 在对应内容区或页脚展示文字说明。
- **响应式托管：** 侧栏断点、抽屉聚焦和菜单关闭均由组件内部完成，页面无需额外写媒体查询。

## 控件高度与状态传递

- **默认同行对齐：** 按钮、单行输入框和下拉框在同一种密度下天然等高；放进 `Inline align="end"` 的筛选条里即可自动底对齐。
- **组合禁用分开控制：** `InputGroup` 只跟随内部输入框的禁用态呈现禁用外观。附着在输入条里的独立操作按钮如果暂不可用，请只禁用按钮本身，不要把整组输入框变灰。
- **表格排序与细胞按钮：** 可排序表头配合 `TableSortButton` 使用，由外层 `TableHead` 持有内距；`DataTable` 单元格内未显式指定尺寸的按钮默认收窄为一号紧凑高度，避免撑高数据行。

## 默认尺度对照

| 视觉角色 | compact | comfortable | dense |
| --- | ---: | ---: | ---: |
| Button / Input / Select 高度 | 32px | 36px | 24px |
| 表格行内 Button 高度 | 24px | 28px | 18px |
| 默认控件字号 | 13px | 13px | 12px |
| Page 左右外边距 | 14px | 18px | 10px |
| Page 上下外边距 | 12px | 16px | 8px |
| 通用内容内距 | 12px | 16px | 8px |
| 页头与正文间距 | 16px | 20px | 12px |
| 标签页导航到面板 | 12px | 16px | 8px |
| 空状态容器内距 | 24px | 32px | 16px |
| 长文阅读字号 | 14px | 14px | 14px |
