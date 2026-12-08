# Continuous theme validation — 2026-10-31

## Implemented scope

The public provider and createTheme now accept numeric density (dense 0, compact 0.5, comfortable 1), independently inherited spacing/size/font/motion multipliers, and card/flat surfaceStyle. tokens.json contains explicit scaling metadata and surface recipes. The generator keeps live CSS references, emits runtime density endpoints and surface bindings, and exposes typed semantic overrides for the new roles. No generated CSS was hand-edited. No CSS zoom or transform is used to simulate geometry.

Card and Panel consume shared fill/edge/elevation; card color utilities use the same fill role. Portals carry the nearest theme values. Reduced-motion preference forces the effective motion multiplier to zero. The single-value Slider now renders one thumb rather than two. Other custom layouts and JS animation metrics have not all been migrated to these axes.

## Executed evidence

- `.logs/theme-continuous-final-check.log`: complete `npm run check` passed, including recipe/source checks, generated tokens/catalog, docs, token audit and all workspace typechecks.
- `.logs/theme-continuous-build.log`: complete `npm run build` passed; static output verified 548 artifacts and 267 component routes with no legacy routes. Existing large-bundle advisories remain.
- `.logs/theme-continuous-regressions.log`: all 6 SegmentedControl and all 3 token contract cases passed. The new theme cases initially failed on exact string equality for fractional layout height (`32.0781px` versus `32.08px`). The assertion now uses a numeric tolerance appropriate to browser layout rounding.
- `.logs/theme-continuous-final-tests.log`: all 3 continuous-theme cases passed. They verify actual interpolation at density 0.51, independent spacing/control/font effects, retained draft, one slider thumb, card-to-flat fill/edge/shadow, portal values, focus restoration, light/dark and reduced motion. Together the relevant 12 distinct cases passed after the correction.
- Initial top-padding expectations were corrected to honor the existing Card header/content text-gap contract; the test separately verifies that smaller top inset and the normal bottom inset.
- Actual browser captures: `.logs/continuous-theme-browser.png` and `.logs/continuous-theme-flat-browser.png`. These show the two surface modes and independent controls on `/docs/theming`. Playwright light/dark captures are `.logs/continuous-theme-{light,dark}.png`.
- `git diff --check` passed. The existing untracked Storybook debug log retained SHA256 `94754B19CDB119F494EC31A924D6BB81BB94559A9BFD41E56D3D9927962815D7`.

## Visual reference and remaining differences

The selected references are the user's AgentTeam/Stepper Form screenshots, affectUI's public component page, and its MIT repository at tree `37b91fa302dea59e28ce1eb2ba7acd7ce23296be`. The repository and registry establish delivery structure and public component implementation details; they do not expose the complete commercial website or Pro source. This round introduces shared geometry infrastructure, not pixel parity with those screenshots. Website typography/proportions, functional grouping, complete per-component docs, illustration composition, custom motions, installation restructuring and obsolete-file cleanup remain in the full rebuild objective.

No component was marked complete in the 267-entry rebuild inventory. No package publication, deployment, Git commit or push was performed.
