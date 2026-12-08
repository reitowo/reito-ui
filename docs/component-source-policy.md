# Component source organization

Ring UI uses a layered, compositional design system. Its public layers are
basic, complex and content. These describe responsibility and dependency direction.

## Responsibilities

| Layer | Responsibility | Examples |
| --- | --- | --- |
| Tokens | Semantic visual values and generated theme/density bridges | `packages/tokens/src/tokens.json` |
| Interaction libraries | Keyboard behavior, focus, selection, editing, and data models | Base UI, React DayPicker, Tiptap, TanStack Table |
| Styled foundation | Adapt interaction primitives to the shared visual contract | Button, Dialog, Select, Field |
| Composed features | Combine foundation controls and explicit data/state callbacks | Combobox, DataTable, RichTextEditor, Transfer |
| Content presentation | Render code and Markdown supplied by the host | CodeBlock, MarkdownContent |
| Host application | Own business data, network requests, execution, and persistence | Lab demos and consuming applications |

Several patterns coexist:

- **Composition:** build larger controls from existing controls instead of
  inheriting component implementations.
- **Compound components:** expose related parts such as DialogContent and
  DialogFooter, or CardHeader and CardContent, so the host can assemble content.
- **Adapter:** foundation components translate third-party interaction APIs into
  Ring's visual and accessibility contract. Retain the real primitive APIs.
- **Controlled/uncontrolled state:** controlled values use props and callbacks;
  local defaults are available where the component's contract supports them.
- **Slots and render callbacks:** `children`, named content props, Base UI
  `render`, and data render callbacks let the host supply content and actions.
  They are different APIs, not one universal slot mechanism.

This is not a strict atoms/molecules/organisms taxonomy, MVC framework, or a
single headless library: Ring ships styled components and composed behavior.

## Style recipes

Short local layout utilities remain in JSX. Longer class recipes use ordered
groups for layout, spacing, surface, typography, motion, and interaction states.
`cn` and CVA accept arrays; preserve utility order and consumer class precedence
when splitting existing strings. Keep variant and size declarations separate.
When a Base UI component accepts a `className` callback, use `mergeStateClassName`
to merge the consumer's result after the primitive supplies its current state.
`AccordionContent` applies a callback to the panel and keeps string classes on
the padded content. `ComboboxInput` passes callbacks to the input and keeps
string classes on the input group.
Do not add a generic wrapper or a new abstraction just to avoid a short class.

Document-wide descendant typography belongs in scoped component CSS, grouped by
paragraphs/headings, lists, code, tables, and editor-specific state. Use the
existing semantic `--rui-*` variables. Keep these rules in the components layer
so consumer utilities can override them. Import component CSS through the shared
`styles.css` entry so package consumers do not need additional imports.

## Rendering and state

Format JSX and event callbacks across readable lines. Extract repeated rendering
when its responsibility is clear and its behavior is actually shared. For
example, virtual and regular DataTable rows use the same cell-content renderer;
asynchronous selectors share idle/loading/error feedback but keep their own
selection, cache, creation, and virtualization behavior.

Use a render function for content that closes over the current component's
state. Do not declare a new React component inside another component's render;
that changes its identity and can remount inputs. A shared React component should
have an explicit props contract and live at module scope.

## Checks

- `npm run components:format` formats the entire UI source tree.
- `npm run components:check` checks formatting and source organization.
- Static class fragments are limited to 300 characters. Split larger recipes by
  responsibility rather than slicing at arbitrary character positions.
- Class recipes targeting six or more document element types must be expressed
  as scoped document CSS. A few local child selectors remain appropriate.
- `npm run check` includes these checks alongside the existing token, catalog,
  design-contract, and type checks. Passing them does not prove API usability or
  rendered behavior; run the relevant interaction and visual checks as well.

Prettier is pinned as a development dependency. Source organization checks use
the TypeScript AST and do not alter generated token files or third-party code.


## 交互原语边界

页面、模板、示例和组件组合使用 Ring UI 控件。需要独立几何或 ARIA 角色的条目、缩略图、分段输入可组合固定版本的 Base UI Button / Input / RadioGroup / Slider；区域样式继续读取共享 tokens，不能引入浏览器默认控件外观。

禁止直接写 button、input、select、textarea、dialog、progress、meter、details、summary 等交互 JSX。check-design 使用 TypeScript AST 检查真实 JSX，代码展示字符串不会被误判。唯一 DOM 实现边界是统一 Textarea，以及内部 FileInput / HiddenInput；后两者仅负责文件访问与表单序列化，不提供独立可见控件。NativeSelect 及 @ringkits/ui/native 已移除，选择统一用 Select / SelectInput。
