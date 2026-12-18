import { defineConfig } from 'astro/config'
import { dataCheck } from './src/integrations/data-check.ts'
import { notFoundPages } from './src/integrations/not-found-pages.ts'
import { SITE_ORIGIN } from './src/site.ts'

export default defineConfig({
    // The canonical host: canonical links and `hreflang` links name it.
    site: SITE_ORIGIN,
    // Static output: the Cloudflare Worker serves the files of `dist/` as assets.
    output: 'static',
    // Each page is a folder with an `index.html`, and each link ends with a slash.
    trailingSlash: 'always',
    build: { format: 'directory' },
    // A text of a data file without one of its languages stops the dev server and the build.
    // The French not found page becomes `fr/404.html`, which the host serves under `/fr/`.
    integrations: [dataCheck(), notFoundPages()]
})
