// Astro writes the French not found page as `fr/404/index.html`. The host
// serves the nearest `404.html` for an unknown path (the Worker setting
// `not_found_handling: "404-page"`), so the page moves to `fr/404.html`.

import { rename, rmdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'

export function notFoundPages(): AstroIntegration {
    return {
        name: 'developassion:not-found-pages',
        hooks: {
            'astro:build:done': async ({ dir, logger }) => {
                const folder = new URL('fr/404/', dir)
                await rename(fileURLToPath(new URL('index.html', folder)), fileURLToPath(new URL('fr/404.html', dir)))
                await rmdir(fileURLToPath(folder))
                logger.info('fr/404/index.html moved to fr/404.html')
            }
        }
    }
}
