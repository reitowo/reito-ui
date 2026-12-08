# Tree 树

`Tree` 展示文件、资源或章节的层级关系。从 `@ringkits/ui/complex` 导入。每个节点的 `id` 在整棵树中稳定且唯一。省略 `children` 表示叶节点，传空数组表示可以展开的空分支。

## 选择与展开

默认是单选 ARIA 树。上下方向键在可见节点间移动，左右方向键展开、进入、折叠或返回父节点，Home 和 End 跳到两端。Enter 或空格选择焦点项。指针点击箭头只展开分支。

```tsx
<Tree nodes={files} label="项目文件" value={fileId} onValueChange={setFileId}
  expanded={folders} onExpandedChange={setFolders} />
```

| 参数 | 类型 | 默认值与用途 |
| --- | --- | --- |
| `nodes` | `TreeNode[]` | 必填。节点支持名称、说明、禁用状态和子节点。 |
| `value` / `defaultValue` / `onValueChange` | 字符串 / 回调 | 受控或非受控的单选节点。 |
| `expanded` / `defaultExpanded` / `onExpandedChange` | 字符串数组 / 回调 | 已展开分支，默认收起。 |
| `selectionMode` | `'single' \| 'checkbox'` | 默认单选。复选提供已选、半选、未选三态。 |
| `checked` / `defaultChecked` / `onCheckedChange` | 字符串数组 / 回调 | 复选节点 ID。 |
| `checkPropagation` | `'cascade' \| 'independent'` | 默认父子级联。禁用节点阻断传播。 |
| `rangeSelection` / `bulkSelection` | 布尔值 | 默认开启。Shift 操作选择可见范围，Ctrl/Cmd+A 切换全树。 |
| `renderTrailing` | `(node: TreeNode) => ReactNode` | 在节点名称后添加内容。 |
| `label` / `emptyMessage` | 字符串 | 树的可访问名称和空态文案。 |

## 复选

```tsx
<Tree nodes={files} label="包含的文件" selectionMode="checkbox"
  checked={included} onCheckedChange={setIncluded} />
```

## 异步分支

给未加载的节点设置 `loadable: true` 并实现 `loadChildren(node, { signal })`。展开触发加载，折叠取消请求，错误行显示重试按钮。改变 `refreshKey` 会重新加载展开的异步分支。可通过 `onResolvedNodesChange` 获取已加载的整棵树。

```tsx
<Tree nodes={roots} label="远程目录" loadChildren={loadFolder} refreshKey={revision} />
```

## 重排

传入 `onMove` 开启原生拖放与 Alt+方向键操作。宿主保存移动结果，同树使用 `moveTreeNode`，跨树使用 `transferTreeNode`。不同树共享相同 `scope` 时允许跨树拖放，`canDrop` 可进一步限制目标。回调的第二个参数包含已加载节点，可同时支持异步和排序。

```tsx
<Tree nodes={files} treeId="files" onMove={(intent, resolved) => {
  const next = moveTreeNode(resolved, intent);
  if (next) setFiles(next);
}} />
```

## 折叠目录

`mode="disclosure"` 提供以 Tab 遍历的目录，分支使用 Collapsible，叶项支持选择和禁用。展开及选择均支持受控模式。

```tsx
<Tree mode="disclosure" nodes={sections} label="文档目录"
  defaultExpanded={['start']} onValueChange={openSection} />
```

Ring UI 的复选、按需加载与展开行为参考了 [PrimeVue Tree](https://primevue.dev/tree/)。[查看 Storybook](http://127.0.0.1:6006/?path=/story/复杂-tree-树--playground)

深色紧凑密度的窄屏示例保留文件图标、层级引线和整行选中区域。Ring UI 通过 Alt 加方向键补充键盘重排。
