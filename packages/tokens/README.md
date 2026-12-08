# Ring Graphite tokens

Original semantic design tokens for Ring UI, with dark/light themes and compact/comfortable density.

```sh
npm install @ringkits/tokens
```

```ts
import '@ringkits/tokens/css';
```

Set `data-theme="dark"` or `light` and `data-density="compact"` on `<html>`. Use compact by default in applications.

Exports:

- `@ringkits/tokens/css`: generated CSS custom properties.
- `@ringkits/tokens/tailwind`: generated Tailwind theme bridge.
- `@ringkits/tokens/json`: source token definitions.
- `@ringkits/tokens/catalog`: generated inspection metadata for every source definition, including source paths, aliases, CSS bindings and scope. Color recipes are identified as recipes rather than independent CSS variables.
- `@ringkits/tokens/metrics`: numeric positioning and timing values with TypeScript declarations.
- `@ringkits/tokens/themes`: runtime theme bindings, color palettes and typed semantic/component overrides. CSS aliases keep their base-variable references; numeric metrics remain build-time defaults.

[Design language and examples](https://reitowo.github.io/reito-ui/) · [Source](https://github.com/reitowo/reito-ui)

MIT. These are original tokens, not official Cursor or Claude tokens.
