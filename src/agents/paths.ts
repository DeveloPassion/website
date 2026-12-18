// The paths of the files for agents (section 2.3 of `documentation/site-map.md`)
// and the Markdown form of each page. The build, the Worker and the tests read
// them here, so that a path has one source.

import { LANGS, type Lang } from '../i18n/lang.ts'
import { ROUTES, type PageId } from '../i18n/routes.ts'
import { SITE_ORIGIN } from '../site.ts'

export const ROBOTS_PATH = '/robots.txt'
export const SITEMAP_PATH = '/sitemap.xml'
export const LLMS_PATH = '/llms.txt'
export const MCP_PATH = '/mcp'
/** The API catalog of RFC 9727. */
export const API_CATALOG_PATH = '/.well-known/api-catalog'
/**
 * The server card of the MCP endpoint. SEP-2127 (final) puts it at
 * `<endpoint>/server-card`; the scanner of isitagentready.com reads the path
 * of the earlier draft. Both answer with the same card.
 */
export const SERVER_CARD_PATHS = [`${MCP_PATH}/server-card`, '/.well-known/mcp/server-card.json'] as const
/** The AI catalog (Agentic Resource Discovery): the site-wide list of the resources for agents. */
export const AI_CATALOG_PATH = '/.well-known/ai-catalog.json'

/** The file name that follows the path of a page in its Markdown form. */
export const MARKDOWN_FILE = 'index.md'

/** The path of the Markdown form of a page path: `/about/` gives `/about/index.md`. */
export function markdownPath(pagePath: string): string {
    return `${pagePath}${MARKDOWN_FILE}`
}

/** An absolute URL on the canonical origin. */
export function absolute(path: string, origin: string = SITE_ORIGIN): string {
    return new URL(path, origin).href
}

export interface PagePath {
    readonly id: PageId
    readonly lang: Lang
    readonly path: string
}

/** Every page of the route table in every language, in the order of the table. */
export function pagePaths(): PagePath[] {
    return ROUTES.flatMap((route) => LANGS.map((lang) => ({ id: route.id, lang, path: route[lang] })))
}
