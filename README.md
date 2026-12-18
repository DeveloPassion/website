# developassion.be

The website of DeveloPassion, the company of Sébastien Dubois: the place to work with him, and the source of truth about the company for people and for AI agents. English at the root, French under `/fr/`.

The site is a static Astro site, served as a Cloudflare Worker with static assets. The specification is `documentation/site-map.md`; the approved design is `documentation/design/mockups/`.

## Requirements

- Bun (version in `package.json`, field `packageManager`)
- Node.js 24 (`.nvmrc`): the Astro command line runs on it

## Commands

| Command | What it does |
|---|---|
| `bun install` | Installs the dependencies. |
| `bun run dev` | Starts the dev server at http://localhost:4321/. |
| `bun run build` | Builds the site into `dist/`. |
| `bun run preview` | Serves `dist/` with the local Worker runtime (`wrangler dev`), with the real 404 handling and trailing slash redirects. |
| `bun run tsc` | Type check of the TypeScript files. |
| `bun run check` | Astro check of the `.astro` files. |
| `bun run blockers` | Lists what must be settled before the launch: the open `[NEED: ...]` markers and the items with `confirmed: false`, each with its pages. Exits 1 while one is open. |
| `bun run test` | The tests (`bun test`), except the tests of the built site. |
| `bun run test:dist` | The tests of the built site (`tests/dist.spec.ts`): run it after `bun run build`. |

`?mode=light` or `?mode=dark` shows a mode, and `?design=signal` shows the Signal theme, for that page view only: a query stores nothing. Only the switches of the header store a choice. Both help for reviews and screenshots.

## Dev server and preview

`bun run dev` does not behave as the host. The French not found page, the status 404 and the trailing slash redirects are only real in `bun run preview` (after `bun run build`), which serves `dist/` with the Worker settings of `wrangler.jsonc`:

1. An unknown path answers 404 with the nearest not found page: `/fr/...` gets `fr/404.html` (French), any other path `404.html` (English). The dev server answers the English not found page for every unknown path, `/fr/...` included.
2. A path without its last slash (`/about`, `/fr/a-propos`, `/fr`) answers a redirect to the path with the slash. The dev server answers 404 for it.
3. `/404` and `/fr/404` answer 200 with the not found page of their language, and `/404.html`, `/404/`, `/fr/404.html` and `/fr/404/` redirect to them. Nothing links to these paths.
4. `wrangler dev` answers these redirects with the status 307. The status of the production host may differ: `tools/check-switch.ts` checks it after the switch.
5. Only the preview sends the headers of `_headers`, the content security policy with them.

## Security headers

`public/_headers` holds the headers of every response: the content security policy, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `X-Frame-Options` and `Cross-Origin-Opener-Policy`. The build fills its marks in `dist/_headers` (`src/integrations/security-headers.ts`):

1. The hash of the one inline script, the head script that shows the mode and the theme before the first paint. The build reads it from the built pages, and it stops when a page holds another inline script. Every other script and every style sheet is a file of the site.
2. The origin of the analytics proxy, from the environment variable `ANALYTICS_ORIGIN` at build time (for example `ANALYTICS_ORIGIN=https://stats.example.com bun run build`). Without it, the policy names no analytics origin.

## Fixed files

The two terms PDF files and `.well-known/funding-manifest-urls` keep their bytes: `tests/fixed-files.spec.ts` compares their SHA-256 hashes. `.well-known/security.txt` must have an `Expires` date less than one year ahead: `bun run test:dist` fails when the date is not later than the build, and prints a warning when fewer than 60 days are left. Then set a new date.

## Structure

| Path | Holds |
|---|---|
| `src/i18n/routes.ts` | The route table: each page with its English and French path. |
| `src/i18n/ui.ts` | The labels of the header, the footer and the controls, in both languages. |
| `src/copy/` | The copy of each page, in both languages. |
| `src/data/` | The data files: profile, contact, legal, profiles, values, services, topics, media kit, catalog, numbers, support. |
| `src/palette/` | The command palette: its entries (built from the data files), its match, the dialog and its loader. |
| `src/styles/` | The tokens, the Aurora and Signal themes, the components. |
| `src/components/`, `src/layouts/`, `src/pages/` | The pages. |
| `public/` | Files served as they are: the terms PDF files, `.well-known/`, the icons. |
| `wrangler.jsonc` | The Worker settings for a local run. |

## Command palette

`/` (outside a field), Ctrl+K or ⌘ K, the search button of the header and the button of the not found page open it. Its entries come from the data files at build time (`src/palette/entries.ts`, one list for each language); the browser loads the palette and the entries of the page language at the first opening. Without JavaScript the search buttons are hidden. The dev server reads the data files when it starts: restart it after a change of a data file.

`bun test src/palette` checks the entries, the match and the keyboard in a DOM. Check by hand in a real browser after a change of the palette (`bun run build`, `bun run preview`), on an English page and on a French page:

1. Press `/`: the palette opens with the focus in the field and the first row selected. The status counts the results.
2. Type `a propos` on a French page: "À propos" is the first row.
3. Press the down and up arrows, End, Home, Page Down: the selection moves and stays in view. Tab keeps the focus in the field.
4. Press Enter: the selected page opens. Ctrl+Enter opens it in a new tab; a middle click on a row too.
5. Type a word that matches nothing: the status says so. Press Escape: the text clears. Press Escape again: the palette closes.
6. Tab to the search button of the header, press Enter, then Escape: the focus is back on the button.
7. Run "Switch to light mode" and "Switch the theme": the mode and the theme change, and stay after a reload.
8. Run "Lire ce site en français" (or "Read this site in English"): the same page opens in the other language.
9. At 390 px: rows are at least 44 px high, and a tap on the backdrop above the palette closes it.


MIT. See `LICENSE` and `ORIGIN.md`.
