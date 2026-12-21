# Tools

## sources.ts

Fetches the sources of the build (the store feed, the testimonials feed of the store, the Obsidian community plugin list, GitHub, the notes website) and writes `src/sources/snapshot.json`. `bun run build` runs it first. It exits 1 and keeps the snapshot when a source does not answer, has a wrong shape, or does not merge with the catalog. See the section Sources of the main `README.md`.

```
bun tools/sources.ts              # live sources
bun tools/sources.ts --snapshot   # no network: check the snapshot and keep it (also SITE_SOURCES=snapshot)
bun test tools/sources.test.ts
```

## deploy/

The manifest and lockfile of the deploy job of the weekly rebuild: Wrangler alone, at the exact version of the root `package.json`. The job installs it with `bun install --frozen-lockfile --ignore-scripts` and runs its `wrangler deploy`; CI runs the same with `--dry-run`. When you change the version of Wrangler in the root `package.json`, change it here too and run `bun install` in `tools/deploy/`.

Both manifests hold an `overrides` block that forces `ws` 8.23.4 (the same in both) and, in the root only, `css-what` 8.1.0, because security advisories hit the older versions that `miniflare` (under Wrangler) pins and that `svgo` asks for. Remove the `ws` override when `miniflare` pins `ws` 8.23.4 or later, and the `css-what` override when `svgo` accepts `css-what` 8. `css-what` 8 is ESM only, so it needs the Node version of `.nvmrc`.

```
bun test tools/deploy.test.ts
```

## check-switch.ts

Checks the switch of developassion.be from the old Netlify site to the new site. Read-only: it sends GET and HEAD requests and DNS-over-HTTPS queries, nothing else. It needs Bun and no npm package.

```
bun tools/check-switch.ts [--target https://developassion.be] [--phase before|after] [--json]
bun tools/check-switch.ts --save-dns-snapshot
bun test tools/check-switch.test.ts
```

It prints PASS, FAIL or SKIP for each check with a short reason, then one manual step. It exits 1 when a check fails (2 for a bad argument).

### Checks in both phases

These must hold before and after the switch.

1. `/terms/` answers 200. `/terms` and the `www` host reach it.
2. The two terms PDF files answer 200 with `application/pdf` and have the SHA-256 of the files in `static/` (or `public/`).
3. `/.well-known/funding-manifest-urls` answers 200 with the content of the repository file.
4. `/about/` and `/services/` answer 200.
5. The home page answers 200 over HTTPS. `http://` and `www` redirect to it.
6. Mail DNS is untouched: MX, SPF and DMARC (and the DKIM selectors listed in the snapshot) equal `tools/check-switch.dns-snapshot.json`.

Checks 1 and 5 test the `http` and `www` variants only for the production host. With another `--target` they test the target alone.

`--target` takes an https URL, or http on `localhost` or `127.0.0.1` for a local run of the built site (`bun run build`, `bun run preview`, then `--target http://localhost:8787 --phase after`). On a local target, check 11 is SKIP: a local run is not served by Cloudflare.

### Checks of the `after` phase

In the `before` phase they are SKIP ("expected after the switch").

7. `/fr/` answers 200 with `lang="fr"`. `/` has an `hreflang` pair.
8. The home page holds structured data with the id `https://developassion.be/#organization`.
9. `/team/` answers 301 to `/about/`. `/elements/` and an unknown path answer 404.
10. `/.well-known/security.txt`, `/robots.txt` (with a `Content-Signal` line), `/sitemap.xml`, `/llms.txt` and `/.well-known/api-catalog` answer 200.
11. The response comes from Cloudflare: `server` is cloudflare, and no `x-nf-request-id` header or Netlify name is present. The old site sits behind the Cloudflare proxy, so `server` alone does not tell the sites apart.

### The DNS snapshot

`--save-dns-snapshot` reads the live records and writes `tools/check-switch.dns-snapshot.json`. DNS records are public, so the file is committed. DKIM selectors are not known: add them by hand to `dkimSelectors` in the file, then run `--save-dns-snapshot` again to record their values (it keeps the list).

### How it fits the switch

1. Run `bun tools/check-switch.ts --save-dns-snapshot` (once, while mail works) and commit the file. Run `--phase before`: it must pass.
2. Save a copy of the DNS zone (export it from the DNS provider).
3. Change the apex and `www` records only. Do not touch MX, SPF, DKIM and DMARC records.
4. Run `bun tools/check-switch.ts --phase after`. Fix what fails.
5. Send one test mail to sebastien@developassion.be and one from it.
6. Remove the old host (Netlify) only when the `after` run passes.
