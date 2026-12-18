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

## Security headers

`public/_headers` holds the headers of every response: the content security policy, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `X-Frame-Options` and `Cross-Origin-Opener-Policy`. The build fills its marks in `dist/_headers` (`src/integrations/security-headers.ts`):

1. The hash of the one inline script, the head script that shows the mode and the theme before the first paint. The build reads it from the built pages, and it stops when a page holds another inline script. Every other script and every style sheet is a file of the site.
2. The origin of the analytics proxy, from the environment variable `ANALYTICS_ORIGIN` at build time (for example `ANALYTICS_ORIGIN=https://stats.example.com bun run build`). Without it, the policy names no analytics origin.

## Structure

| Path | Holds |
|---|---|
| `src/i18n/routes.ts` | The route table: each page with its English and French path. |
| `src/i18n/ui.ts` | The labels of the header, the footer and the controls, in both languages. |
| `src/copy/` | The copy of each page, in both languages. |
| `src/data/` | The data files: profile, contact, legal, profiles, values, services, topics, media kit, catalog, numbers, support. |
| `src/styles/` | The tokens, the Aurora and Signal themes, the components. |
| `src/components/`, `src/layouts/`, `src/pages/` | The pages. |
| `public/` | Files served as they are: the terms PDF files, `.well-known/`, the icons. |
| `wrangler.jsonc` | The Worker settings for a local run. |

## License

MIT. See `LICENSE` and `ORIGIN.md`.
