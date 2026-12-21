// Writes the files for agents into `dist/` after the build (section 2.3 of
// the site map), from the generators of `src/agents/`: `robots.txt`,
// `sitemap.xml`, `llms.txt`, the Markdown form of each page and language
// (`<page path>index.md`), the server card of `/mcp`, the API catalog and the
// AI catalog. The Worker serves the discovery files with their media types.
// It also writes the list of the ecosystem menu (`/ecosystem.json`), which the
// other sites of the owner read at their build.

import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'
import { aiCatalog, apiCatalog, serverCard } from '../agents/discovery.ts'
import { llmsText } from '../agents/llms.ts'
import { pageMarkdown } from '../agents/markdown.ts'
import {
    AI_CATALOG_PATH,
    API_CATALOG_PATH,
    LLMS_PATH,
    markdownPath,
    pagePaths,
    ROBOTS_PATH,
    SERVER_CARD_PATHS,
    SITEMAP_PATH
} from '../agents/paths.ts'
import { robotsText } from '../agents/robots.ts'
import { sitemapXml } from '../agents/sitemap.ts'
import { ECOSYSTEM_PATH } from '../data/ecosystem.ts'
import { ecosystemList } from '../lib/ecosystem.ts'

/** Every file for agents, by site path. */
export function agentFiles(): Map<string, string> {
    const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`
    const files = new Map<string, string>([
        [ROBOTS_PATH, robotsText()],
        [SITEMAP_PATH, sitemapXml()],
        [LLMS_PATH, llmsText()],
        [API_CATALOG_PATH, json(apiCatalog())],
        [AI_CATALOG_PATH, json(aiCatalog())],
        [ECOSYSTEM_PATH, json(ecosystemList())],
        ...SERVER_CARD_PATHS.map((path) => [path, json(serverCard())] as [string, string])
    ])
    for (const page of pagePaths()) {
        files.set(markdownPath(page.path), pageMarkdown(page.id, page.lang))
    }
    return files
}

export function agentFilesIntegration(): AstroIntegration {
    return {
        name: 'developassion:agent-files',
        hooks: {
            'astro:build:done': async ({ dir, logger }) => {
                const root = fileURLToPath(dir)
                const files = agentFiles()
                for (const [path, content] of files) {
                    const target = join(root, ...path.split('/').filter((part) => part !== ''))
                    await mkdir(dirname(target), { recursive: true })
                    await writeFile(target, content, 'utf8')
                }
                logger.info(`${String(files.size)} files for agents written`)
            }
        }
    }
}
