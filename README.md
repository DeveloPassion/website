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
| `bun run build` | Fetches the live sources (`bun run sources`), then builds the site into `dist/`. `SITE_SOURCES=snapshot bun run build` builds from the last snapshot, with no network. |
| `bun run sources` | Fetches the live sources and writes `src/sources/snapshot.json` (section Sources). |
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

The template also allows `https://www.dsebastien.net` in `connect-src` (the members API, for the newsletter form) and in `form-action` (its newsletter page, for the form without JavaScript).

## Analytics

Plausible, through the first-party proxy of the owner. The settings come from environment variables at build time; none of them is in the repository. With none set (a local build, the tests, CI), the pages have no analytics tag and send nothing.

| Variable | Holds |
|---|---|
| `ANALYTICS_ORIGIN` | The https origin of the proxy, with no path. It turns the analytics on, gives the host of the script and of the events, and is the one analytics origin of `script-src` and `connect-src`. |
| `ANALYTICS_DOMAIN` | The site id in Plausible. Required with `ANALYTICS_ORIGIN`. |
| `ANALYTICS_SCRIPT_PATH` | Optional. The path of the `script.manual.js` on the proxy (default: `/js/script.manual.js`). |
| `ANALYTICS_EVENT_PATH` | Optional. The path of the events on the proxy (default: `/api/event`). |

A build with a part of them (the origin without the domain, a domain or a path without the origin) stops and names the missing variable. Run `bun run test:dist` with the same environment as the build: it checks that the analytics origin, and only it, is in the policy and on every page.

The script is the `manual` variant: each page sends its own page view (`src/analytics/track.ts`), in both languages. A not found page sends `/404` as its address, with the missing path as the property `path`. The events (`src/lib/events.ts`), for the goals of Plausible:

| Event | Sent on | Properties |
|---|---|---|
| `contact_email` | a click on the email address | `page` |
| `booking` | a click on the booking link | `page` |
| `media_kit_download` | a click on a file of the media kit | `page`, `file` (the file name) |
| `link_out` | a click (or a middle click) on a link to another site | `page`, `host` (the host of the target) |
| `palette_open` | an opening of the command palette | `page`, `via` (`button` or `key`) |
| `newsletter_submit` | a submit of the newsletter form | `page`, `result` (`sent`, `already`, `invalid`, `refused` or `failed`) |

`page` is the id of the page in the route table (`home`, `contact`, `media-kit`, ...), the same in both languages, or `not-found`. For the goals: a custom event goal for each event, a pageview goal for `/404`, and the custom properties `page`, `file`, `host`, `via`, `result` and `path`. A signup is the goal `newsletter_submit` with `result` `sent`.

## Newsletter form

The form of the footer subscribes a reader to the newsletter of `https://www.dsebastien.net` (Ghost), as the notes website does: an integrity token from its members API, then the signup with that token (`src/newsletter/signup.ts`). Ghost sends a mail that the reader must confirm. The form checks the address first, then shows "sending", the success or the error in a live region in the place of the hint (`src/newsletter/form.ts`); the messages come from `src/i18n/ui.ts`. Without JavaScript the form opens the newsletter page of dsebastien.net; its field has no name, so the address never goes into an address bar. `bun test src/newsletter` checks it with a fake network: never post a real address to the live service from a test or a trial.

## For AI agents

The site is the source of truth about the company for AI agents too (target: level 4 of https://isitagentready.com/). Everything below comes from the data files and the page dictionaries, at build time (`src/integrations/agent-files.ts` writes the files into `dist/`), and from the same modules in the Worker (`worker/worker.ts`).

| URL | What it is |
|---|---|
| `/robots.txt` | One group for every crawler, `Content-Signal: search=yes, ai-input=yes, ai-train=yes`, the sitemap. |
| `/sitemap.xml` | Every page in both languages, each with its `hreflang` alternates and `x-default`. |
| `/llms.txt` | The index for language models, in English then in French. The footer links to it ("For AI agents"). |
| `<page path>index.md` | The Markdown form of each page (`/about/index.md`, `/fr/a-propos/index.md`), from the same dictionaries and data as the page. A page asked for with `Accept: text/markdown` answers it, with `Vary: Accept`. Each page declares it with `<link rel="alternate" type="text/markdown">`. |
| `Link` header of each page | The Markdown form, `llms.txt` (`describedby`), the sitemap and the API catalog. |
| JSON-LD in each page | The organization (`https://developassion.be/#organization`), the person, the web site, the page with its breadcrumb, the services that are on. A data block: the content security policy needs no exception. |
| `/mcp` | The MCP endpoint: Streamable HTTP, stateless, read-only, no sign-in, 60 requests a minute for each client. |
| `/mcp/server-card`, `/.well-known/mcp/server-card.json` | The server card (SEP-2127), with the fields that scanners read. |
| `/.well-known/api-catalog` | The API catalog (RFC 9727, `application/linkset+json`), listing `/mcp`. |
| `/.well-known/ai-catalog.json` | The AI catalog, listing the server card, `llms.txt` and the sitemap. |

Rules for every file for agents (`src/agents/sources.ts`): a service whose switch is off is nowhere; an open `[NEED]` fact is left out; a number or a line with `confirmed: false` is never given as a fact (the Markdown form marks it "not confirmed", `/mcp` gives it with `"confirmed": false` and a notice, `llms.txt` and the structured data leave it out). `bun test src/agents worker` checks them.

The tools of `/mcp`, each with `lang` (`en` or `fr`): `get_profile`, `list_services`, `list_catalog` (optional `family`), `search_catalog` (`query`), `get_media_kit`, `get_contact`, `list_pages`. The endpoint serves the revision 2026-07-28 (per-request `_meta`, `server/discover`) and the legacy revisions 2025-11-25, 2025-06-18 and 2025-03-26 (`initialize`). Try it after `bun run build` and `bun run preview`:

```sh
curl -s http://localhost:8787/mcp -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"curl","version":"1"}}}'
curl -s http://localhost:8787/mcp -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
curl -s http://localhost:8787/mcp -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"search_catalog","arguments":{"query":"obsidian","lang":"fr"}}}'
curl -s -H 'Accept: text/markdown' http://localhost:8787/fr/a-propos/
```

The rate limit of `/mcp` counts the requests of each client address, as Cloudflare gives it (`cf-connecting-ip`): an IPv4 address on its own, an IPv6 address by its /64 prefix. Agents that share one address share one count of 60 requests a minute: agents behind one company proxy, or agents that run on Cloudflare Workers and reach the site from a shared Cloudflare address, can get `429` with `Retry-After: 60` before each one has made 60 requests. The binding counts in each Cloudflare location, so the limit is approximate. With no binding (a local run), a limit kept in the memory of each instance applies.

The dev server (`bun run dev`) does not have these files: they are written after the build.

## Ecosystem menu

The sites of the owner show one shared menu of his sites, with developassion.be as the hub. This site is the source of the list: the build writes it to `/ecosystem.json` (https://developassion.be/ecosystem.json). Each other site takes a copy of the file at its own build and draws the menu with its own code. No site loads a script or a file of another site in the browser.

The file has this form (version 1):

```json
{
  "version": 1,
  "hub": "https://developassion.be/",
  "sites": [
    { "id": "developassion", "name": "DeveloPassion", "url": "https://developassion.be/", "line": { "en": "...", "fr": "..." }, "hub": true },
    { "id": "dsebastien-net", "name": "dsebastien.net", "url": "https://www.dsebastien.net", "line": { "en": "...", "fr": "..." }, "hub": false }
  ]
}
```

1. `sites` is in the order of the menu. The hub is the first entry and the only one with `hub` set to `true`.
2. `line` has a text in English and in French. The French text holds its typography (a narrow no-break space before `: ; ? !`).
3. A change that breaks a reader raises `version`. A new entry or a new text does not.

The list is in `src/data/ecosystem.ts`: the text of the hub, and the ids of the other entries. The name, the address and the line of each other entry come from the catalog (`src/data/catalog.ts`), so a site changes in one place. `src/lib/ecosystem.spec.ts` checks the form.

## Sources

Some names, links and numbers come from other sites, read once at each build (section 3.6 of `documentation/site-map.md`). `bun run build` runs `tools/sources.ts` before Astro. It fetches each source with a time limit of 20 s and one retry, checks its shape, merges it with the catalog, and writes `src/sources/snapshot.json`. The data files, the pages, the files for agents and the Worker all read that one snapshot.

| Source | What the site takes from it |
|---|---|
| The store feed, `https://www.store.dsebastien.net/products-light.json` | The name and the link of each store item, by id. No price is read. |
| The testimonials feed, `https://www.store.dsebastien.net/testimonials.json` | Every testimonial of the store (product, author, role, company, quote, `featured`, source link), matched to the catalog by product id. The quotes stay in English. The feed must have at least one featured quote. |
| The Obsidian community plugin list (`community-plugins.json` of `obsidianmd/obsidian-releases`) | The name and the link of each plugin whose repository owner is `dsebastien` or `knowii-oss` (by `owner/repository`; the free-text `author` field never counts), and the count of plugins. |
| The GitHub API, `https://api.github.com/users/dsebastien` | The count of public repositories. One request for each build, with a plain `User-Agent`, and the token of the job in GitHub Actions (`GITHUB_TOKEN`) when there is one. |
| `https://notes.dsebastien.net/llms.txt` | The count of public notes: the sum of its indexes by note type. |

`src/data/catalog.ts` keeps what the sources do not hold: the family of each item, its line in both languages, its status (`on-hold`), `shown` and the order. A store item is `from: 'store'`, a plugin `from: 'obsidian'`; any other item has its own name and link. A store item keeps a name of its own only where the feed has a sales title (two items). The computed numbers (`src/data/numbers.ts`, with a `source`) are the plugins, the public repositories, the public notes and the books (the count of the Books family); they carry the date of the snapshot. The counts of the other families come from their items. Hand numbers keep their `checked` date and their `confirmed` flag.

Each name from a source loses its line breaks and control characters, so that it cannot add a heading or a list item to the files for agents. A store link must be a plain https URL on `store.dsebastien.net`, `www.store.dsebastien.net`, `www.dsebastien.net` or `notes.dsebastien.net` (`STORE_LINK_HOSTS` of `src/sources/config.ts`), with no user name or port; a plugin link is `https://github.com/<owner>/<repository>` for one of the two owners. Any other link is a wrong shape.

The rules. When a source does not answer or its shape is wrong, `bun run build` stops with a message that names the source, keeps the snapshot as it was, and nothing is deployed: the last good version of the site stays live. The same holds for these errors of the merge:

1. A feed id that the catalog does not know: the message says what to add. A new product is not launched until it is in the data of this site.
2. A catalog plugin that left the community list; the same `owner/repository` twice in the list; or a catalog plugin whose repository name is in the list under both owners. The last two name both entries.
3. An item that is not from the store but holds a feed id or links a product page of the store: only feed ids make store links.

These are warnings: a store item that left the feed (the site leaves it out, and the links to it), and a plugin of the list that the catalog does not know (it counts in the number of plugins, but has no line yet).

The snapshot is committed: it is the last good version of the sources, so that the type check, the tests, the dev server and an offline build work with no network. A build with the live sources rewrites it; commit it when it changed. For local work with no network, `SITE_SOURCES=snapshot bun run build` (or `bun tools/sources.ts --snapshot`) uses it as it is and prints a warning: its numbers keep the date of the snapshot, so never deploy such a build. The tests never call the network: `bun test src/sources tools/sources.test.ts` checks the parsers, the merge rules, the retry, the failure of a source and the snapshot mode with the fixture files of `src/sources/fixtures/`. In CI, the checks and the tests read the committed snapshot and the build reads the live sources.

## Weekly rebuild

`.github/workflows/weekly-rebuild.yml` runs each Monday at 05:17 UTC and on a manual start (Actions, "Weekly rebuild", "Run workflow"). It builds with the live sources, runs the type check, the Astro check, the tests and the tests of the built site, then deploys the Worker with its assets in one `wrangler deploy` (the settings of `wrangler.jsonc`, unchanged). When a source fails or a check fails, the job fails and nothing is deployed; GitHub mails the failure of a scheduled run to the person who last changed its schedule.

The deploy is a job of its own. The job `rebuild` installs the packages of the project, builds and checks, and never sees the Cloudflare secrets; it hands `dist/` and the snapshot to the job `deploy` as an artifact. The job `deploy` runs only from the default branch, in the GitHub environment `production`. It installs no package of the project: in a step with no secret, it installs Wrangler alone from `tools/deploy/` (its own manifest and lockfile, the same version as the root `package.json`, no install script), and only the last step, `wrangler deploy`, gets the secrets. CI runs the same install and a `wrangler deploy --dry-run` on each push. `wrangler.jsonc` turns off the `workers.dev` address and the preview URLs (`workers_dev` and `preview_urls` set to `false`), so the site is reachable only on the custom domain, which is attached at the switch.

At the switch, the owner creates the environment `production` (Settings, Environments), limits its deployment branches to the default branch, and puts the two Cloudflare secrets in it rather than in the repository. Until then, GitHub creates the environment with no protection on the first deploy run.

The deploy is off by default. The repository settings it reads (names only, none is in the repository):

| Name | Kind | Holds |
|---|---|---|
| `WEEKLY_DEPLOY` | Variable | `true` turns the deploy on. Any other value, or none: build and checks only. |
| `CLOUDFLARE_API_TOKEN` | Secret (environment `production`) | A Cloudflare API token that can deploy Workers on the one account, with no other right. |
| `CLOUDFLARE_ACCOUNT_ID` | Secret (environment `production`) | The Cloudflare account. |
| `ANALYTICS_ORIGIN`, `ANALYTICS_DOMAIN`, `ANALYTICS_SCRIPT_PATH`, `ANALYTICS_EVENT_PATH` | Variables | The analytics of the production build (section Analytics). |

With `WEEKLY_DEPLOY` set to `true` and a secret missing, the job fails before the deploy. GitHub runs a schedule only from the default branch, so the weekly run starts when this workflow is on the default branch. GitHub also turns a schedule off after 60 days with no activity in a public repository: start it again from the Actions tab.

## Fixed files

The two terms PDF files and `.well-known/funding-manifest-urls` keep their bytes: `tests/fixed-files.spec.ts` compares their SHA-256 hashes. `.well-known/security.txt` must have an `Expires` date less than one year ahead: `bun run test:dist` fails when the date is not later than the build, and prints a warning when fewer than 60 days are left. Then set a new date.

## Structure

| Path | Holds |
|---|---|
| `src/i18n/routes.ts` | The route table: each page with its English and French path. |
| `src/i18n/ui.ts` | The labels of the header, the footer and the controls, in both languages. |
| `src/copy/` | The copy of each page, in both languages. |
| `src/data/` | The data files: profile, contact, legal, profiles, values, services, topics, media kit, catalog, numbers, support. |
| `src/legal/` | The full French text of the current terms (version 2), word for word from its PDF file, shown on the French terms page. Not a data file: the French typography of the site does not apply to it. |
| `src/palette/` | The command palette: its entries (built from the data files), its match, the dialog and its loader. |
| `src/styles/` | The tokens, the Aurora and Signal themes, the components. |
| `src/components/`, `src/layouts/`, `src/pages/` | The pages. |
| `src/sources/` | The sources of the build: their addresses, the parsers, the fetch, the merge with the catalog, and the snapshot (`snapshot.json`). |
| `public/` | Files served as they are: the terms PDF files, `.well-known/`, the icons. |
| `src/agents/` | The files for agents: robots, sitemap, `llms.txt`, the Markdown form of each page, the structured data, the discovery documents and the tools of `/mcp`. |
| `worker/` | The Worker: the redirect of `www.developassion.be` (301 to the same path and query on `https://developassion.be`, before any other rule; no other host redirects), Markdown negotiation, `Link` headers, the moved paths, `/mcp`, the media types of the discovery files. |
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
