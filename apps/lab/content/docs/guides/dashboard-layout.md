# 工作台布局

包含左侧主导航与主内容区的中后台或桌面工作台，统一使用 `@ringkits/ui/basic` 的 Dashboard 组件族搭出外壳，无需自己编写响应式断点样式或固定定位代码。

## 标准代码骨架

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
} from '@ringkits/ui/basic';

export function AppShell({ brand, groups, identity, title, actions, panels, onNavigate }) {
  return (
    <DashboardGroup>
      <DashboardSidebar>
        <DashboardSidebarHeader>{brand}</DashboardSidebarHeader>
        <DashboardSidebarContent>
          <DashboardNavigationMenu groups={groups} onNavigate={onNavigate} />
        </DashboardSidebarContent>
        <DashboardSidebarFooter>{identity}</DashboardSidebarFooter>
      </DashboardSidebar>

      <DashboardPanel header={<DashboardNavbar title={title} actions={actions} />}>
        <Page inset>
          <Page.Header title={title} />
          <Page.Content>{panels}</Page.Content>
        </Page>
      </DashboardPanel>
    </DashboardGroup>
  );
}
```

## 区域职责分工

| 组件 | 负责事项 | 注意点 |
| --- | --- | --- |
| DashboardGroup | 接管外层可用宽高并协调折叠状态 | 嵌入局部受限容器时可传入 `height="parent"` |
| DashboardSidebar | 管理侧栏固定宽度与窄屏抽屉弹窗 | 顶部放品牌，底部放用户信息，中间菜单区独立滚动 |
| DashboardNavbar | 渲染顶部标题、主操作及桌面折叠 / 移动端菜单开关 | 保持顶栏精简，不要堆砌装饰条 |
| DashboardNavigationMenu | 渲染分组菜单、选中态及移动端点击后自动收起 | 支持键盘漫游与禁用项标识 |
| DashboardPanel | 提供顶栏与单一主滚动体 | 滚动体本身不加边距，让 `Page inset` 管理外边界 |

## 叠加多栏工作区

如果页面内部还需要分栏（如「列表 + 详情检查器」或「目录 + 编辑器」），可在 `DashboardPanel` 内直接组合 `@ringkits/ui/complex` 的 `WorkspaceLayout` 或 `ResizableWorkspace`：

- 版本化分栏状态请使用 `useWorkspaceLayoutState` 或 `useResizableWorkspaceState` 管理，与主导航状态分开存储。
- 宽容器下两栏并排呈现；容器变窄时 `WorkspaceLayout` 自动切换为单栏，无需额外维护两套布局。
