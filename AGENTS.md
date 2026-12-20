# Contributing to developassion.be

This repository holds the source of developassion.be, the company website of DeveloPassion and the entry point to all of its work. Its readers are people and AI agents.

## Documentation surfaces

- `README.md`: landing page. What this is and how to run it.
- `ORIGIN.md`: the source of each part copied from another repository.
- `GLOSSARY.md`: the domain language. Terms only, no implementation details. Created when the first term is settled.
- `tools/README.md`: the build and check scripts.
- `documentation/`: technical documentation for contributors and coding agents.
  - `site-map.md`: the specification of the pages, the routes in both languages and the blocks of each page.
  - `copy/`: the final text of each page, in English and in French (see `copy/README.md`).
  - `design/mockups/`: the approved mockups of the pages.
  - `adr/`: architecture decision records, `0001-slug.md`, one short paragraph each.
  - `plans/`: specs and plans.

## Stack

- Astro (static output), TypeScript in strict mode, plain CSS with tokens (no CSS framework), Bun.
- Hosting: a Cloudflare Worker with static assets. `wrangler.jsonc` is for a local run and the weekly deploy: no account, no route; its only deploy settings turn off the `workers.dev` address and the preview URLs.
- Exact dependency versions only (no `^` or `~`).

## Commands

Run before each push: `bun run tsc`, `bun run check`, `bun run test`, `bun run build`, `bun run test:dist`. CI runs the same steps on every pushed branch. `bun run build` fetches the live sources first and fails when one does not answer; with no network, `SITE_SOURCES=snapshot bun run build` uses the committed snapshot (README, section Sources).

## Rules

1. **Never push to `main` directly.** `main` is the default branch and the live site: the weekly rebuild deploys from it. Work on a ticket branch, and merge it after its checks.
2. **Tokens only.** Components read the tokens of `src/styles/tokens.css` (CSS names such as `var(--surface)`). No raw colour, no `--theme-*` variable outside `src/styles/themes/`. `src/styles/design.spec.ts` checks it, and checks the contrast (WCAG 2.2 AA) of both themes in both modes.
3. **Data files are the single source.** Names, links and numbers come from `src/data/`. No page repeats them by hand. A number that only the owner knows has the date of its last check, and the page shows that date.
4. **Both languages are required.** Each text of a data file is `{ en, fr }`. The build stops when a language is missing, except for catalog lines, which show the English line marked as English and print a warning. The copy of each page has the same keys in both languages: the compiler and the tests check it.
5. **One route table.** A new page gets its row in `src/i18n/routes.ts` first. No redirect on the browser language.
6. **A service whose switch is off shows nowhere.** Read the services through `enabledServices()` and `leadService()`.
7. **Fixed files keep their bytes.** The two terms PDF files and `.well-known/funding-manifest-urls` must not change. A test checks the hashes.
8. **Accessibility is WCAG 2.2 AA.** One h1 per page, landmarks, a visible focus, touch targets of 44 px (2.75rem) for a touch pointer (the controls of the header shrink to 36 px only for a fine pointer, `pointer: fine`, as in the design), field borders of 3:1, no motion when the reader asks for less.
9. **No secret in the repository.** No account id, no API key, no private host name.
10. Record the source of copied code in `ORIGIN.md`.
11. **No inline script, no inline style.** The content security policy (`public/_headers`) allows the files of the site and the hash of the head script only. A new script is a file (a `<script>` that Astro bundles), a new style goes in `src/styles/`, and a new external origin goes in `public/_headers`.
