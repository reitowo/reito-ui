# Homepage component showcase — 2026-10-30

The shared header label is now “组件”. The homepage follows the publicly inspected affectUI homepage composition: concise hero, two rounded primary/secondary links, a filterable component gallery and a complete working-surface example. Installation is the secondary hero destination rather than a third competing action. All six previews use existing public Ring components, with independent reset controls and canonical component-document links. The full workspace, theme inspector and installation/AI documentation remain available further down the page.

The reference was inspected in dark mode in-browser at https://www.affectui.com/, including its component grid. The resulting composed page was inspected in dark mode; final responsive screenshots cover light/dark at 390px and 1440px. Ring retains its own selected primary color, Chinese copy, tokens and full-size interactive components. It does not reproduce customer logos, restricted source, subscriptions or the reference's reduced-scale complex previews. See [reference provenance](references.md).

Executed evidence:

- `npm run check`: `.logs/affect-home-check.log`.
- `npm run build`: `.logs/affect-home-build.log`.
- `tests/home.spec.ts`: six cases initially passed, including workspace state/code/inspector, component navigation and four responsive/accessibility/theme-persistence cases. The added showcase case initially used an incorrect exact text assertion for the approval status; the shared component includes the request title in its status. After asserting the actual status role/text, that case passed in `.logs/affect-home-interaction-recheck.log`. Seven distinct cases passed across these runs; they are not a single clean seven-case invocation.
- The showcase case verifies two hero links, the short navigation label, six previews, filtering to three per category, button interaction/reset, approval interaction/reset and navigation to InputTags documentation.
- Two additional light/dark comfortable-density cases at 390px passed in `.logs/affect-home-comfortable.log`, including category selection, approval and width checks. The distinct total across the scoped runs is nine cases.
- `.logs/affect-home-browser.png` records the actual rendered desktop page. `.logs/home-{dark,light}-{390,1440}.png` are the rendered responsive captures.

No package publishing, remote deployment or Git push was performed. Interaction/accessibility and build results do not establish pixel equivalence with the reference.
