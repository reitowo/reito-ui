# Ring UI

Graphite desktop React components use Base UI and shared design tokens for compact controls, neutral surfaces, and dark and light themes. The package exposes basic, complex, and content components.

## Install

```sh
npm install @ringkits/ui @ringkits/tokens react react-dom
```

React 19 is required. Import the prebuilt styles once; a Tailwind build is not required just to render the components.

```tsx
import '@ringkits/tokens/css';
import '@ringkits/ui/styles.css';
import { Button, Input } from '@ringkits/ui/basic';

export function Search() {
  return <div className="ring-root">
    <Input aria-label="Search" />
    <Button>Search</Button>
  </div>;
}
```

Set `data-theme="dark"` (or `light`) and `data-density="compact"` on the document's `<html>` element so portaled menus share the theme. Compact is the application default.


`RingThemeProvider` supports runtime colors and typed `tokens` overrides. Shared semantic roles feed component defaults for Button, Input, Menu, Card and ScrollArea; nested scopes and overlays inherit the nearest configuration. See the [component token guide](https://github.com/reitowo/reito-ui/blob/main/docs/component-tokens.md) for keys and scope boundaries.

- [Live examples and Storybook](https://reitowo.github.io/reito-ui/)
- [Installation and migration guide](https://github.com/reitowo/reito-ui/blob/main/docs/reuse-guide.md)
- [Source and issues](https://github.com/reitowo/reito-ui)

MIT. Third-party notices are included in the package. AI examples demonstrate local UI state; the library does not provide a model backend.
