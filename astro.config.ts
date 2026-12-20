import { defineConfig } from 'astro/config'
import { agentFilesIntegration } from './src/integrations/agent-files.ts'
import { dataCheck } from './src/integrations/data-check.ts'
import { notFoundPages } from './src/integrations/not-found-pages.ts'
import { paletteDataModules } from './src/integrations/palette-data.ts'
import { securityHeaders } from './src/integrations/security-headers.ts'
import { SITE_ORIGIN } from './src/site.ts'

export default defineConfig({
    // The canonical host: canonical links and `hreflang` links name it.
    site: SITE_ORIGIN,
    // Static output: the Cloudflare Worker serves the files of `dist/` as assets.
    output: 'static',
    // Each page is a folder with an `index.html`, and each link ends with a slash.
    trailingSlash: 'always',
    // No inline style sheet: the content security policy allows the files of the site only.
    build: { format: 'directory', inlineStylesheets: 'never' },
    // A text of a data file without one of its languages stops the dev server and the build.
    // The French not found page becomes `fr/404.html`, which the host serves under `/fr/`.
    // `dist/_headers` gets the hash of the head script and the analytics origin.
    // The files for agents (robots, sitemap, llms.txt, Markdown forms, discovery) are written last.
    integrations: [dataCheck(), notFoundPages(), securityHeaders(), agentFilesIntegration()],
    vite: {
        // The entries of the command palette, one module for each language.
        plugins: [paletteDataModules()],
        // No inline script and no inline asset: every script is a file of the
        // site. The one inline script is the head script (`src/lib/theme.ts`).
        build: { assetsInlineLimit: 0 }
    }
})
