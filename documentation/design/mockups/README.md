# Design mockups

The approved design of the rebuilt site (2026-12-18), as static HTML. The Astro pages follow these mockups and the site map (`documentation/site-map.md`).

The text on the pages is a draft from real material. It is not the final copy. Markers `[NEED: ...]` name facts that are still missing.

## Use

1. Build the pages: `node build.mjs`. It wraps each fragment of `src/` in the shared header and footer and writes one HTML file for each page beside this file.
2. Open `_review.html`. It lists the pages in the dark and light modes, and the options.
3. Optional: `bun serve.mjs` serves the folder at `http://localhost:8377/`.

## Files

| File | Holds |
|---|---|
| `site.css` | Tokens of the Aurora and Signal themes (copied from `dsebastien/dsebastien-website@08d1e513`) and the components. |
| `pages-a.css`, `pages-b.css` | Styles of single pages. |
| `site.js` | Mode and theme switches, the phone menu, the command palette. |
| `build.mjs` | The shared header and footer in English and French, and the honeycomb drawing. |
| `src/` | One fragment for each page. `home.fr.html` is the one French page. |
| `assets/` | Font, portrait, logos, and a copy of the media kit. |

## Decided on 2026-12-18

1. Home hero: the portrait.
2. Slogan: in the footer logo on every page, and over the numbers of the home page.
3. Support link of the header: a text link.
4. Catalog: each item shows one time, in its best family. A side list on desktop and chips on phone. All plugins are listed.
5. PKM coaching on the Services page: write or book a call. No link to a page with a price.
6. The navigation folds into the menu below 76rem, because the French labels are longer.
