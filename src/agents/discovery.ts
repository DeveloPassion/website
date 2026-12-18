// The discovery documents of the MCP endpoint, written at build time and
// served by the Worker with their media types:
// 1. the server card (SEP-2127, final; wire format of the server card
//    extension), with the fields of the earlier draft that the scanner of
//    isitagentready.com reads (`serverInfo`, `transport`, `capabilities`);
// 2. the API catalog of RFC 9727 (`application/linkset+json`);
// 3. the AI catalog (Agentic Resource Discovery) that lists the card.

import packageJson from '../../package.json'
import { LEGAL } from '../data/legal.ts'
import { PROFILE } from '../data/profile.ts'
import { SITE_NAME, SITE_ORIGIN } from '../site.ts'
import { absolute, API_CATALOG_PATH, LLMS_PATH, MCP_PATH, SERVER_CARD_PATHS, SITEMAP_PATH } from './paths.ts'

/** The protocol versions of the MCP endpoint: the current revision first, then the legacy ones it still serves. */
export const MCP_VERSIONS = ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26'] as const
export type McpVersion = (typeof MCP_VERSIONS)[number]
/** The revisions with per-request metadata and no `initialize` (modern). */
export const MODERN_VERSIONS: readonly string[] = ['2026-07-28']

/** The version of the server: the version of the site. */
export const SERVER_VERSION: string = packageJson.version

/** The identity of the server. */
export function serverInfo(): { name: string; title: string; version: string; description: string; websiteUrl: string } {
    return {
        name: `${new URL(SITE_ORIGIN).hostname.split('.').reverse().join('.')}/site`,
        title: `${SITE_NAME} (${PROFILE.name})`,
        version: SERVER_VERSION,
        description: `Read-only facts about ${PROFILE.name} and ${LEGAL.name}, in English and French.`,
        websiteUrl: absolute('/')
    }
}

export const SERVER_CARD_TYPE = 'application/mcp-server-card+json'
export const SERVER_CARD_SCHEMA = 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json'

/** The server card of `/mcp`. */
export function serverCard(origin?: string): Record<string, unknown> {
    const info = serverInfo()
    const endpoint = absolute(MCP_PATH, origin)
    return {
        $schema: SERVER_CARD_SCHEMA,
        name: info.name,
        title: info.title,
        version: info.version,
        description: info.description,
        websiteUrl: absolute('/', origin),
        remotes: [{ type: 'streamable-http', url: endpoint, supportedProtocolVersions: [...MCP_VERSIONS] }],
        // The fields of the earlier draft (SEP-1649), which scanners still read.
        serverInfo: { name: info.name, title: info.title, version: info.version },
        transport: { type: 'streamable-http', endpoint },
        capabilities: { tools: { listChanged: false } },
        authentication: { required: false }
    }
}

export const API_CATALOG_TYPE = 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"'

/** The API catalog (RFC 9727): one entry, the MCP endpoint, described by its card and by `llms.txt`. */
export function apiCatalog(origin?: string): Record<string, unknown> {
    return {
        linkset: [
            {
                anchor: absolute(MCP_PATH, origin),
                'service-desc': [{ href: absolute(SERVER_CARD_PATHS[0], origin), type: 'application/json' }],
                'service-doc': [{ href: absolute(LLMS_PATH, origin), type: 'text/markdown' }]
            },
            {
                anchor: absolute(API_CATALOG_PATH, origin),
                item: [{ href: absolute(MCP_PATH, origin) }]
            }
        ]
    }
}

/** The AI catalog: the server card, `llms.txt` and the sitemap. */
export function aiCatalog(origin?: string): Record<string, unknown> {
    const host = new URL(origin ?? SITE_ORIGIN).hostname
    return {
        specVersion: '1.0',
        host: { displayName: SITE_NAME, identifier: `did:web:${host}` },
        entries: [
            {
                identifier: `urn:air:${host}:mcp:site`,
                displayName: serverInfo().title,
                type: SERVER_CARD_TYPE,
                url: absolute(SERVER_CARD_PATHS[0], origin),
                representativeQueries: [
                    `Who is ${PROFILE.name}?`,
                    `Which services does ${LEGAL.name} offer?`,
                    `How do I book a call with ${PROFILE.name}?`
                ]
            },
            {
                identifier: `urn:air:${host}:docs:llms`,
                displayName: `${SITE_NAME} llms.txt`,
                type: 'text/markdown',
                url: absolute(LLMS_PATH, origin)
            },
            {
                identifier: `urn:air:${host}:docs:sitemap`,
                displayName: `${SITE_NAME} sitemap`,
                type: 'application/xml',
                url: absolute(SITEMAP_PATH, origin)
            }
        ]
    }
}
