# Origin of copied code

Parts of the look and of the theme logic of this site are copied from the notes website of Sébastien Dubois, a public repository under the MIT license.

Source: `dsebastien/dsebastien-website@08d1e513` (https://github.com/dsebastien/dsebastien-website/tree/08d1e513). The approved mockups of this site (`documentation/design/mockups/`) were made from the same commit.

| File here | Source | What changed |
|---|---|---|
| `src/styles/themes/aurora.css` | `apps/site/src/styles/themes/aurora.css` | Only the tokens this site uses. No badge, canvas, network, reader or note tokens. Values of the approved mockups (`card-pad`). Added `brand` (the flower), `slogan`, `violet` and the hero glows. |
| `src/styles/themes/signal.css` | `apps/site/src/styles/themes/signal.css` | Same token list as Aurora. The values that the mockups take from Aurora (overlay, raised and header shadows, easing, card padding) are written in full. |
| `src/styles/tokens.css` | `apps/site/src/styles/tokens.css` | Smaller contract. Adds the short names that the components read in CSS (`--surface`, `--text`, ...), set again on any `[data-theme]` element. |
| `src/styles/base.css`, `src/styles/components.css` | `documentation/design/mockups/site.css` (its token values come from the files above) | The review options of the mockups (hero variant, slogan place, support button, screenshot mode) are removed; one breakpoint (76rem) folds the navigation. |
| `src/lib/theme.ts` | `apps/site/src/mode.ts`, `apps/site/src/designs.ts` | No list view, pin, appearance panel or install script. The labels come from data attributes. `?mode=` shows a mode without storing it. |
| `src/styles/design.spec.ts` | `apps/site/src/design.spec.ts` | The logic (tokens-only guard, WCAG luminance and contrast, the second theme gives every variable). The pairs are the ones of this site; no graph, badge or system-mode fixtures. |
| `src/components/Icon.astro` | `apps/site/src/components/Footer.astro` | The GitHub, LinkedIn, YouTube, X and Bluesky icons. |
| `src/palette/loader.ts` | `apps/site/src/palette/loader.ts` at `b83a2dc8` | `opensPalette()` (the keys), the hidden field that holds the focus on a phone while the palette loads, the one dynamic import at the first opening. No search form, no graph keys, no fallback to a search page; any `data-palette-open` element opens it; the shortcut reads ⌘ K on Apple devices. |
| `worker/worker.ts` (`clientKey`, the `RateLimiter` type) | `apps/site/worker/agent-search.ts` at `a119ed9f` | The key of the rate limit for a client address (an IPv6 address counts by its /64 prefix) and the shape of the Workers Rate Limiting binding. The rest of the Worker is new: no notes resolver, no search endpoint. |
| `src/agents/robots.ts` | `apps/site/src/robots.ts` at `a119ed9f` | The shape of the file (one group for every crawler, the Content Signals line, `Allow: /`, the sitemap line). The signals add `ai-train=yes`, and a comment says what they mean. |
| `src/palette/palette.ts` | `apps/site/src/palette/palette.ts` at `b83a2dc8` | The native dialog opened as modal, the combobox field with `aria-activedescendant`, the listbox with labelled groups, the live status that is only written when its text changes, Escape that clears then closes, the focus return, the backdrop click, the hooks that click the mode button and change the theme select. Not copied: the search engine, the session, the commands and the press hold. New: rows are links (`a href`) or buttons, Home, End, Page Up and Page Down, a touch does not move the selection, every label from the dictionary. |

The font is Noto Sans, self-hosted through `@fontsource-variable/noto-sans` (SIL Open Font License 1.1).
