# Unified documentation site

The site uses React Router 8 with a Vite-base-aware BrowserRouter. The route table is `apps/lab/src/site/router.tsx`; path metadata and static-host shells live in `apps/lab/src/routes.ts`. Pages do not implement their own history stack.

The complete functionality tree is [页面与功能树](../apps/lab/content/docs/site-map.md), published at `/docs/site-map`.

## Consolidation

The previous site rendered components through four implementations: App/Lab, Overview/Atlas, Gallery detail and Docs. It also had Templates and a legacy Examples alias, with a seven-page fictional magazine mixed into the catalog. These implementations and their unused CSS are deleted. Old addresses have no redirects.

One header exposes documentation, components and templates. Each component has one canonical page with its interactive preview, demo source, usage and source links. Directory and related cards mount nearby inert previews alongside their links.

React Router owns links, matching, parameters and browser history. Templates navigate within the mounted application, preserving Dashboard mail/reply state between pages. Static hosting emits direct-entry HTML shells and a 404 shell without a custom redirect script.

## Inspected references

- [Base UI Button](https://base-ui.com/react/components/button): persistent navigation, exact example source, usage and API on the same page. Navigation retains anchor semantics.
- [affectUI Introduction](https://www.affectui.com/docs/introduction): documentation and components share the sidebar; preview/source precede usage. Only public documentation was inspected.
- [Nuxt UI templates](https://ui.nuxt.com/templates), [Dashboard](https://dashboard-template.nuxt.dev/), [Chat](https://chat-template.nuxt.dev/) and [Landing](https://landing-template.nuxt.dev/): application-oriented content replaces fictional magazine/private-chat content.
- [React Router routing](https://reactrouter.com/start/declarative/routing): BrowserRouter, Routes, Route, Link and parameter hooks are used directly.

Ring keeps its tokens, React/Base UI components and typography. No restricted source or third-party branding is copied. Executed checks and visual differences are recorded separately after verification; this document does not claim pixel parity.

## Discovery taxonomy

`packages/ui/src/component-groups.json` assigns component purposes. `build-catalog.mjs` rejects unknown, duplicate or unassigned component IDs. The generated manifest carries the package layer and purpose for each family. The sidebar, directory, Markdown and LLM indexes use this metadata. Application examples live under `/templates`.

The sidebar and directory load a shared metadata index. Each article requests its own content.json with the rendered guide and demo source. The same build snapshot supplies these payloads, Markdown mirrors and the LLM indexes. Directory query parameters are `collection`, `category` and `q`; every component still has one canonical path. Typography and work-surface inset roles live in the shared documentation component tokens. Screens and blocks choose full canvas width by collection, so prefixed canonical ids do not fall through to small-control widths.

## Inline component previews

`ComponentThumbnail` renders an inline, inert sample alongside the card's accessible link. It shares the app's module graph and theme. The shared intersection observer mounts nearby samples in batches and releases distant ones. Demos that register shortcuts, open overlays, or scroll programmatically can use their `thumbnail` prop to render an inert sample without those effects.

`preview-presentation.ts` selects the layout for the detail and thumbnail. The generated manifest supplies `demoFile` and `demoExport`. The typed loader imports a standalone demo directly when one exists, and loads the corresponding catalog module for demos still defined there. `npm run catalog:check` checks both generated outputs for drift. `RelatedComponents` uses the same cards and search matches API names, readable names and IDs.
