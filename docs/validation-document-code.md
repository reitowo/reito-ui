# Component detail typography and code surfaces

## Reference and scope

Inspected the public [Filter Menu page](https://www.affectui.com/components/filter-menu) in dark Clean mode at a 1280×720 CSS viewport. Compared the complete detail flow, including the use/not-use lists, installation, usage, API, keyboard, accessibility, motion and responsive notes. The public Filter page has no Related or Examples section; those sections were not invented as reference content. Ring retains its own working host examples and developer resources.

Measurements came from rendered DOM/CSS and native screenshots, not from a commercial registry implementation. The public [Segmented Control page](https://www.affectui.com/components/segmented-control) remains a separate reference for its different preview frame. No proprietary font, brand asset or Pro implementation was imported.

| Slot | Public reference | Ring default documentation |
| --- | --- | --- |
| Article width | 894px | 894px |
| H1 | 32 / 44px, 600 | 32 / 44px, 600 |
| Lead | 16 / 24px | 16 / 24px |
| Body | 14 / 22px | 14 / 22px |
| H2 | 20 / 24px, 600; 8px bottom inset | Same roles |
| Section separation | 48px | 48px; developer resources moved to the footer |
| List | 18px indent, 8px row gap | Same roles |
| Paragraph separation | 12px | 12px |
| Code toolbar | 40px; 13 / 18.571px; 14px start / 6px end inset | Same compact roles |
| Usage code | 12.5 / 21px; 14px × 16px inset | Same compact roles |
| Command | 12.5 / 18.571px; 14px × 16px inset | Same compact roles |
| Line number | 24px column + 16px gap | Same minimum column and gap; grows for additional digits |
| API table | 13 / 20px; 40px header; 12px × 14px cells | Shared table roles |
| API inline code | 12.5px, regular, inherited Inter | Inherited Inter Variable/system CJK stack |

The reference's **actual code text**, not only its pre container, uses Inter. Documentation therefore uses a scoped CodeBlock font-family role; the reusable component keeps its normal monospace default. The existing unlayered syntax selector previously forced every code node back to monospace. It now inherits the selected code surface's font. Native inspection confirmed both the pre and text nodes agree.

## Implementation and definition

- `components.documentation` owns the shared reading, table, inline-code and install-control roles. `components.code-block` owns code typography, toolbar, padding, line numbers, foreground and surface. Density roles interpolate the toolbar and padding; font/size/spacing axes remain independent.
- `CodeBlock` adds an optional command presentation, a React toolbar slot and visual line numbers. Line numbers are generated decoration inside an aria-hidden, nonselectable gutter. They add no source text, preserve multiline syntax tokens and never enter copied content. Unsupported languages still preserve literal source.
- `DocCodeBlock` is shared across documentation. Its package-manager radio selection only changes displayed/copied commands. It executes nothing. The selector uses scoped SegmentedControl radius/fill/indicator roles rather than a page CSS override.
- Filter Menu's authored description becomes its lead, without rendering frontmatter or repeating the lead below the preview. Installation and Usage are separate. Root, group and option APIs each document actual types/defaults. Keyboard, accessibility, selection/focus, disabled/empty/host-update, theme/response and motion contracts remain explicit. Detailed behavior notes follow the API instead of interrupting Usage → API.
- Developer resources remain available at the document footer. Removing their extra row from below the preview reduced the first-section gap from 78px to 48px.

## Evidence and limits

The first seven-case layout run passed six cases and failed the local-large-font case: the copy button inherited the new font through a broad Button transition and briefly lagged behind its header. CodeBlock now limits that transition to colors. Native inspection also exposed the separate forced-font selector; checking only the pre container would have missed the actual text font. Regression assertions now inspect the code text itself.

Measurements are not a claim of whole-library visual completion. Ring uses its own localized content, selected theme accent, syntax grammar and neutral palette. The npm compiled-package install flow intentionally differs from affectUI's shadcn registry flow. Its preview toolbar, developer footer and working examples serve this repository's supported tools. Line-number tint, syntax categories and remaining neutral/color fidelity still require explicit rendered-style acceptance; the full library goal remains active.

## Final verification

- `.logs/detail-verified-check.log`: full `npm run check` passed; 281 documentation pages, 663 audited visual files, zero unapproved values, 29 existing exact exceptions and 8,192 token-backed occurrences.
- `.logs/detail-verified-build.log`: full `npm run build` passed; UI, site, Storybook and Workbench; 549 direct-entry/resource artifacts and 267 canonical component routes. Existing large-chunk advisories remain.
- `.logs/detail-verified-tests.log`: **96 passed** in 3.7 minutes, with retries disabled. Includes the seven new detail/code layout cases, existing syntax/Markdown/streaming behavior, Filter Menu selection/focus/real-timeline motion, SegmentedControl theme/keyboard/drag/touch behavior, nested token generation and canonical docs/mirrors. These are regression results, not proof of identical pixels.
- `.logs/detail-public-consumer.log`: strict TypeScript against public compiled entry points and public CodeBlock SSR passed, including new props, literal HTML escaping, line-number structure and shipped CSS. No registry publication or remote package installation occurred.
- Native screenshots: `.logs/filter-detail-reading-browser.png`, `.logs/filter-detail-usage-browser.png`, `.logs/filter-detail-api-browser.png`; matching public reference captures are under `.logs/reference/filter-detail-*.png`.
- Actual CSS/text-node measurements: `.logs/reference/filter-menu-detail-metrics.json` and `.logs/filter-menu-detail-local-metrics.json`. The latter confirms the 48px first-section gap and actual Inter text, not merely container styles.

That checkpoint closed typography/spacing and complete detail modules, but left rendered color/style fidelity open. The subsequent [surface and syntax pass](validation-source-surfaces.md) now supplies direct light/dark slot measurements, separate 40% line-number ink, the smaller structured-token lexer, shared frame/control finishes and explicit readable-light differences. Its final results supersede the earlier color remainder here. It does not imply whole-library completion. No commit, push or publication occurred.
