# Unified site validation

Validated locally on 2026-10-30, on `codex/unified-docs-router`.

## Scope and completion

`git pull --ff-only` reported already up to date at `dd286eb93035be41b3e452f02843e8ca1aecc960` before editing. The resulting page/function tree is published at `/docs/site-map`; routing and reference decisions are recorded in [site architecture](site-architecture.md).

React Router owns route matching, links, parameters and browser history. The public site has Home, unified documentation/components and three application templates. Each of the 267 component families has a canonical page with a live example, its actual example source, usage and inspection/review tools. Markdown and LLMS resources come from the same documentation pipeline.

The old App/Lab, Overview/Atlas and Gallery implementations, standalone theme page, Examples registry and Nanchuang magazine source/CSS were removed. Legacy addresses have no compatibility redirects. Their direct entries show the not-found page without rewriting the address. Unused homepage chrome styles, stale token-policy exceptions and the two unused Atlas preview-height tokens were also removed. Generated token output was rebuilt through `npm run tokens:build`.

Dashboard provides overview/date-range, inbox/reply, customer-table and settings interactions; Chat provides local conversations/history/model selection and IME-safe composition; Landing provides product/features, billing plans, FAQ and calls to action. These remain clearly labeled local examples, without account, AI, billing or backend connections.

## Executed checks

The ignored `.logs/` directory contains the local execution evidence; it is not part of the deliverable source.

| Check | Actual result | Evidence |
| --- | --- | --- |
| `npm run check` | Passed, including documentation validation, token audit and workspace typechecks | `.logs/unified-verified-check.log` |
| `npm run build` | Passed; static route/resource check passed | `.logs/unified-verified-build.log` |
| Final Lab typecheck/build after removing unused Home CSS | Passed; only the large-chunk advisory remained | `.logs/unified-lab-final-build.log` |
| Final token audit | 599 files, 0 unapproved values, 29 exact exceptions, 7,474 token references | `.logs/unified-cleanup-audit.log` |
| Static output validation | 548 required artifacts, 267 component routes; no emitted legacy route directories | `.logs/unified-static-check.log` |
| Production build with `/ring-ui/` base | Passed; the same 548 artifact checks passed with the prefix | `.logs/unified-pages-final-build.log`, `.logs/unified-pages-dist/` |
| Unified-site and token-inspector smoke run | 26 passed | `.logs/unified-final-smoke.log` |
| All-component default action/state traversal | 267 unique families, 0 probe failures | `.logs/unified-probes-final.log`, `.logs/catalog-state-probes.json` |
| AgentLanes expanded-detail geometry | 4 passed across light/dark and compact/comfortable | `.logs/unified-lane-densities.log` |
| Directory-style trailing-slash entry URLs | 1 passed | `.logs/unified-trailing-slash.log` |
| Rendered responsive pages, 390/1440px and light/dark | 4 passed, covering five routes per case | `.logs/unified-rendered-viewport.log` |
| Rendered palette/system-theme inheritance across docs and templates | 1 passed | `.logs/unified-rendered-palette.log` |

The migrated 70-case regression selection was verified incrementally: its first run passed 63 cases; selector repairs passed six of the remaining cases; the final all-component probe passed after correcting its Reset scope, recognizing intentionally expanding carousel cards and fixing a real AgentLanes timeline-height issue. This is not a claim of a single clean 70-case invocation. The later smoke and focused runs overlap these checks and must not be summed as distinct coverage.

Responsive screenshot tests explicitly wait for the actual page heading, input or demo and loaded fonts. Early captures that only waited for the root theme attribute could capture lazy-loading blanks; the final screenshot run replaced those captures with rendered content. Palette tests likewise wait for rendered content and assert the chosen Rose primary rather than accepting a neutral default.

`git diff --check` passed. A production-source search found no old custom routing/history implementation, Atlas classes or Nanchuang source references. The unrelated untracked `apps/storybook/debug-storybook.log` was preserved, SHA-256 `94754B19CDB119F494EC31A924D6BB81BB94559A9BFD41E56D3D9927962815D7`.

## Visual review and remaining differences

The following were inspected as references, rather than treated as specifications to copy:

- [Base UI Button](https://base-ui.com/react/components/button), dark: persistent documentation navigation, preview/source and usage on one page. Ring retains its own compact typography, token styling and preview/source tabs, with a right-hand contents list on wide screens.
- [affectUI Introduction](https://www.affectui.com/docs/introduction), dark: documentation and component discovery in shared navigation. Ring keeps one component detail implementation instead of separate gallery and documentation detail pages.
- [Nuxt Dashboard](https://dashboard-template.nuxt.dev/), dark: working sidebar, short toolbar, date range, summary cards, chart and inbox. The composed Ring Dashboard was inspected in-browser and in `.logs/unified-dashboard-dark-1440.png`; it has neutral Ring surfaces and local data, while the reference uses larger typography and colored statistics/chart styling.
- [Nuxt Chat](https://chat-template.nuxt.dev/), dark: centered empty-state heading/composer/suggestions and conversation history. Ring follows this composition while clearly exposing local preset replies instead of a connected model or authentication flow.
- [Nuxt Landing](https://landing-template.nuxt.dev/): public page content informed the observability product/features, plans and FAQ. The Ring light 390px full-page rendering was inspected in `.logs/unified-landing-light-390.png`. It stacks plans and features without horizontal overflow; the large hero wraps across lines. No claim of a pixel comparison with the Nuxt Landing page is made.

The final rendered screenshot set covers documentation, templates index, Dashboard, Chat and Landing in both themes at 390px and 1440px; component checks also cover both densities. The production-prefixed Button page was opened in the browser at `/ring-ui/docs/components/button/` and its sidebar navigation to installation retained the base prefix. Evidence: `.logs/unified-router-pages-prefix.png`.

Builds and interaction/accessibility checks establish the exercised behavior, not pixel equivalence or exhaustive coverage of every component prop/state. Existing large bundle warnings remain. This work did not run remote CI, publish npm, push commits or deploy a remote site.
