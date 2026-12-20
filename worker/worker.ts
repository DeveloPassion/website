// The Worker of the site: it runs before the static assets (`run_worker_first`
// in `wrangler.jsonc`) and gives them back through the `ASSETS` binding, with
// these additions (section 2.3 and 2.4 of `documentation/site-map.md`):
// 0. a request on `www.` + the site host answers 301 to the same path and
//    query on the site host, before any other rule;
// 1. a page asked for as `text/markdown` gets its Markdown form (built at
//    `<page path>index.md`), with `Vary: Accept`;
// 2. every page gets the `Link` header: its Markdown form, `llms.txt`, the
//    sitemap and the API catalog;
// 3. `/team/` moves to `/about/` (301); `/elements/` and any unknown path
//    answer 404 with the not found page of their language (the assets
//    setting `not_found_handling`);
// 4. `/mcp`: the read-only MCP endpoint, with a rate limit for each client;
// 5. the discovery files get their media types (the API catalog has no
//    extension) and CORS.
//
// The responses of the assets carry the headers of `_headers` (the content
// security policy). The responses made here set their own security headers.
// The types below name only what the Worker uses of the host, so the code
// needs no package of the host and runs in the tests as it is.

import { answerPost } from '../src/agents/mcp.ts'
import { API_CATALOG_TYPE } from '../src/agents/discovery.ts'
import {
    AI_CATALOG_PATH,
    API_CATALOG_PATH,
    LLMS_PATH,
    MARKDOWN_FILE,
    markdownPath,
    MCP_PATH,
    SERVER_CARD_PATHS,
    SITEMAP_PATH
} from '../src/agents/paths.ts'
import { DEFAULT_SOURCES, type AgentSources } from '../src/agents/sources.ts'
import { routeOfPath } from '../src/i18n/routes.ts'
import { SITE_ORIGIN } from '../src/site.ts'

/** The static files of the Worker: the binding of its assets. */
export interface StaticFiles {
    fetch(request: Request): Promise<Response>
}

/** A Workers Rate Limiting binding. */
export interface RateLimiter {
    limit(options: { key: string }): Promise<{ success: boolean }>
}

export interface Environment {
    readonly ASSETS: StaticFiles
    /** The rate limit of `/mcp`. Without it (a test, a host with no binding), a limit for each instance applies. */
    readonly MCP_RATE_LIMITER?: RateLimiter
}

/** The rate limit of `/mcp` for each client address: requests in a period of seconds (10 or 60 for the binding). */
export const MCP_RATE = { limit: 60, period: 60 } as const

/** Old paths that moved (section 2.4 of the site map). */
export const MOVED: Readonly<Record<string, string>> = { '/team/': '/about/', '/team': '/about/' }

/** The security headers of a response made by the Worker (the assets get theirs from `_headers`). */
export const OWN_HEADERS: Readonly<Record<string, string>> = {
    'content-security-policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'strict-transport-security': 'max-age=31536000',
    'x-frame-options': 'DENY',
    'cross-origin-resource-policy': 'same-site'
}

/** The host of the site (from `SITE_ORIGIN`), and the `www` host that redirects to it. */
const SITE_HOST = new URL(SITE_ORIGIN).hostname
const WWW_HOST = `www.${SITE_HOST}`

/**
 * The redirect of the `www` host: the same path and query on the site origin.
 * The target starts with `SITE_ORIGIN` and a path always starts with `/`, so
 * no request can make it point to another host. `undefined` for any other host.
 */
export function wwwRedirect(url: URL): string | undefined {
    if (url.hostname.toLowerCase() !== WWW_HOST) return undefined
    return `${SITE_ORIGIN}${url.pathname}${url.search}`
}

function own(body: BodyInit | null, status: number, headers: Readonly<Record<string, string>> = {}): Response {
    return new Response(body, { status, headers: { ...OWN_HEADERS, ...headers } })
}

/** The `Link` header of a page: its Markdown form, `llms.txt`, the sitemap and the API catalog. */
export function pageLinks(path: string): string {
    return [
        `<${markdownPath(path)}>; rel="alternate"; type="text/markdown"`,
        `<${LLMS_PATH}>; rel="describedby"; type="text/plain"`,
        `<${SITEMAP_PATH}>; rel="sitemap"; type="application/xml"`,
        `<${API_CATALOG_PATH}>; rel="api-catalog"`
    ].join(', ')
}

/** The quality of each media range of an `Accept` header. */
function acceptRanges(accept: string): Map<string, number> {
    const ranges = new Map<string, number>()
    for (const part of accept.split(',')) {
        const [range = '', ...parameters] = part.trim().toLowerCase().split(';')
        if (range === '') continue
        const q = parameters.map((parameter) => /^\s*q\s*=\s*([\d.]+)\s*$/u.exec(parameter)?.[1]).find((value) => value !== undefined)
        const quality = q === undefined ? 1 : Number(q)
        ranges.set(range.trim(), Number.isNaN(quality) ? 0 : quality)
    }
    return ranges
}

/** True when an `Accept` header asks for Markdown before HTML. */
export function wantsMarkdown(accept: string | null): boolean {
    if (accept === null) return false
    const ranges = acceptRanges(accept)
    const markdown = ranges.get('text/markdown') ?? 0
    if (markdown <= 0) return false
    const html = ranges.get('text/html')
    return html === undefined || markdown >= html
}

/**
 * The key of the rate limit for a client address: an IPv4 address as it is
 * (and the IPv4 of a mapped address), an IPv6 address by its /64 prefix, so
 * that the addresses of one connection share one count. `undefined` for a
 * text that is not an address. Copied from the notes website (see ORIGIN.md).
 */
export function clientKey(address: string): string | undefined {
    const text = address.trim().toLowerCase()
    const four = /^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/u.exec(text)?.[1]
    if (four !== undefined) {
        return four.split('.').every((part) => Number(part) <= 255) ? four : undefined
    }
    if (!/^[\da-f:]+$/u.test(text) || text.split('::').length > 2) return undefined
    const [head = '', tail] = text.split('::')
    const words = (part: string): string[] => (part === '' ? [] : part.split(':'))
    const front = words(head)
    const back = tail === undefined ? [] : words(tail)
    const missing = 8 - front.length - back.length
    if (tail === undefined ? missing !== 0 : missing < 1) return undefined
    const all = [...front, ...Array<string>(tail === undefined ? 0 : missing).fill('0'), ...back]
    if (all.some((word) => word.length > 4)) return undefined
    const prefix = all.slice(0, 4).map((word) => word.replace(/^0+(?=.)/u, ''))
    return `${prefix.join(':')}::/64`
}

/** The most clients that the fallback limit keeps in memory. */
const MEMORY_LIMITER_KEYS = 10_000

/**
 * A fixed-window limit kept in the memory of one instance: the fallback when
 * the host gives no binding. Its memory is bounded: when it holds more than
 * `MEMORY_LIMITER_KEYS` clients, it drops the ones whose window started
 * first. A few new clients no longer reset every count, but 10,000 new
 * clients within one period still push the oldest ones out.
 */
export function memoryLimiter(rate: { limit: number; period: number } = MCP_RATE, now: () => number = Date.now): RateLimiter {
    // In the order in which each window started: the first key is the oldest.
    const windows = new Map<string, { start: number; count: number }>()
    return {
        limit({ key }) {
            const time = now()
            const window = windows.get(key)
            if (window === undefined || time - window.start >= rate.period * 1000) {
                windows.delete(key)
                windows.set(key, { start: time, count: 1 })
                for (const oldest of windows.keys()) {
                    if (windows.size <= MEMORY_LIMITER_KEYS) break
                    windows.delete(oldest)
                }
                return Promise.resolve({ success: true })
            }
            window.count += 1
            return Promise.resolve({ success: window.count <= rate.limit })
        }
    }
}

/** A response of the assets, with headers added. Its own headers (from `_headers`) stay. */
function withHeaders(response: Response, headers: Readonly<Record<string, string>>): Response {
    const copy = new Response(response.body, response)
    for (const [name, value] of Object.entries(headers)) {
        if (name === 'vary') {
            const current = copy.headers.get('vary')
            copy.headers.set('vary', current === null || current === '' ? value : `${current}, ${value}`)
        } else {
            copy.headers.set(name, value)
        }
    }
    return copy
}

const JSON_RPC_HEADERS = { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' }

async function mcp(request: Request, env: Environment, limiter: RateLimiter, sources: AgentSources): Promise<Response> {
    if (request.method !== 'POST') {
        return own(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Use POST: this endpoint has no event stream and no session.' } }), 405, {
            ...JSON_RPC_HEADERS,
            allow: 'POST'
        })
    }
    const origin = request.headers.get('origin')
    if (origin !== null && origin !== new URL(request.url).origin && origin !== SITE_ORIGIN) {
        return own(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Origin not allowed.' } }), 403, JSON_RPC_HEADERS)
    }
    const key = clientKey(request.headers.get('cf-connecting-ip') ?? '') ?? 'unknown'
    const { success } = await (env.MCP_RATE_LIMITER ?? limiter).limit({ key: `mcp:${key}` })
    if (!success) {
        return own(
            JSON.stringify({
                jsonrpc: '2.0',
                id: null,
                error: { code: -32000, message: `Too many requests: the limit is ${String(MCP_RATE.limit)} requests in ${String(MCP_RATE.period)} seconds for each client.` }
            }),
            429,
            { ...JSON_RPC_HEADERS, 'retry-after': String(MCP_RATE.period) }
        )
    }
    const answer = await answerPost(request, { sources, origin: SITE_ORIGIN })
    if (answer === undefined) return own(null, 202, { 'cache-control': 'no-store' })
    return own(JSON.stringify(answer.body), answer.status, JSON_RPC_HEADERS)
}

/** The media type of each discovery file, and whether other sites may read it from a browser. */
const DISCOVERY: Readonly<Record<string, { type: string; cors: boolean; link?: string }>> = {
    [API_CATALOG_PATH]: { type: API_CATALOG_TYPE, cors: true, link: `<${API_CATALOG_PATH}>; rel="api-catalog"` },
    [AI_CATALOG_PATH]: { type: 'application/json', cors: true },
    ...Object.fromEntries(SERVER_CARD_PATHS.map((path) => [path, { type: 'application/json', cors: true }]))
}

export interface WorkerOptions {
    /** The services and the catalog items: the tests switch a service off. */
    readonly sources?: AgentSources
    /** The fallback rate limit. */
    readonly limiter?: RateLimiter
}

export function createWorker(options: WorkerOptions = {}): { fetch(request: Request, env: Environment): Promise<Response> } {
    const sources = options.sources ?? DEFAULT_SOURCES
    const limiter = options.limiter ?? memoryLimiter()
    return {
        async fetch(request, env) {
            const url = new URL(request.url)
            const path = url.pathname

            const www = wwwRedirect(url)
            if (www !== undefined) return own(null, 301, { location: www, 'cache-control': 'public, max-age=3600' })

            if (path === MCP_PATH) return mcp(request, env, limiter, sources)

            const moved = MOVED[path]
            if (moved !== undefined) return own(null, 301, { location: moved, 'cache-control': 'public, max-age=3600' })

            const discovery = DISCOVERY[path]
            if (discovery !== undefined) {
                const response = await env.ASSETS.fetch(request)
                if (response.status !== 200) return response
                return withHeaders(response, {
                    'content-type': discovery.type,
                    'cache-control': 'public, max-age=3600',
                    ...(discovery.cors ? { 'access-control-allow-origin': '*' } : {}),
                    ...(discovery.link === undefined ? {} : { link: discovery.link })
                })
            }

            if (path.endsWith(`/${MARKDOWN_FILE}`)) {
                const response = await env.ASSETS.fetch(request)
                return response.status === 200 ? withHeaders(response, { 'content-type': 'text/markdown; charset=utf-8' }) : response
            }

            const page = routeOfPath(path)
            if (page !== undefined && (request.method === 'GET' || request.method === 'HEAD')) {
                const links = { link: pageLinks(path), vary: 'Accept' }
                if (wantsMarkdown(request.headers.get('accept'))) {
                    const markdown = await env.ASSETS.fetch(new Request(new URL(markdownPath(path), url), { method: request.method }))
                    if (markdown.status === 200) {
                        return withHeaders(markdown, { ...links, 'content-type': 'text/markdown; charset=utf-8' })
                    }
                }
                return withHeaders(await env.ASSETS.fetch(request), links)
            }

            return env.ASSETS.fetch(request)
        }
    }
}

export default createWorker()
