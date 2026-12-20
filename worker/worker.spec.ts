// The Worker as a pure `fetch` function, with a fake `ASSETS` binding that
// holds the files for agents (made by the generators) and one HTML stub for
// each page. The real assets behaviour (the not found page of each language,
// the trailing slash) is checked by `bun run preview` and the switch check.

import { describe, expect, test } from 'bun:test'
import { MCP_VERSIONS } from '../src/agents/discovery.ts'
import { ERRORS } from '../src/agents/mcp.ts'
import { toolDefinitions } from '../src/agents/mcp-tools.ts'
import { pagePaths } from '../src/agents/paths.ts'
import { DEFAULT_SOURCES } from '../src/agents/sources.ts'
import { SERVICES } from '../src/data/services.ts'
import { agentFiles } from '../src/integrations/agent-files.ts'
import { clientKey, createWorker, memoryLimiter, MOVED, wantsMarkdown, type Environment, type RateLimiter } from './worker.ts'

const FILES = new Map<string, { body: string; type: string }>([
    ...[...agentFiles()].map(([path, body]) => [path, { body, type: path.endsWith('.md') ? 'text/markdown' : 'application/octet-stream' }] as const),
    ...pagePaths().map((page) => [page.path, { body: `<!doctype html><html lang="${page.lang}"><title>${page.id}</title></html>`, type: 'text/html; charset=utf-8' }] as const)
])

/** The fake assets: a known file answers 200 with a header of `_headers`; anything else answers 404. */
const env: Environment = {
    ASSETS: {
        fetch(request: Request): Promise<Response> {
            const path = new URL(request.url).pathname
            const file = FILES.get(path)
            const body = request.method === 'HEAD' ? null : (file?.body ?? 'not found')
            return Promise.resolve(
                new Response(body, {
                    status: file === undefined ? 404 : 200,
                    headers: { 'content-type': file?.type ?? 'text/html', 'x-from-headers-file': 'yes' }
                })
            )
        }
    }
}

const BASE = 'https://developassion.be'
const worker = createWorker()
const get = (path: string, headers: Record<string, string> = {}, method = 'GET'): Promise<Response> =>
    worker.fetch(new Request(`${BASE}${path}`, { method, headers }), env)

describe('the Worker module', () => {
    test('every named export is a function or an object: the Workers runtime refuses to start on any other value', async () => {
        const exported = Object.entries(await import('./worker.ts')).filter(([name]) => name !== 'default')
        const wrong = exported.filter(([, value]) => typeof value !== 'function' && (typeof value !== 'object' || value === null)).map(([name]) => name)
        expect(wrong).toEqual([])
    })
})

describe('Markdown negotiation', () => {
    test('a page asked for as text/markdown gets its Markdown form, with Vary and Link', async () => {
        const response = await get('/fr/a-propos/', { accept: 'text/markdown' })
        expect(response.status).toBe(200)
        expect(response.headers.get('content-type')).toBe('text/markdown; charset=utf-8')
        expect(response.headers.get('vary')).toContain('Accept')
        expect(await response.text()).toContain('# À propos de moi')
    })

    test('a browser gets the HTML page, also with Vary and the Link header', async () => {
        const response = await get('/about/', { accept: 'text/html,application/xhtml+xml,*/*;q=0.8' })
        expect(response.headers.get('content-type')).toContain('text/html')
        expect(response.headers.get('vary')).toContain('Accept')
        const link = response.headers.get('link') ?? ''
        expect(link).toContain('</about/index.md>; rel="alternate"; type="text/markdown"')
        expect(link).toContain('</sitemap.xml>; rel="sitemap"')
        expect(link).toContain('</.well-known/api-catalog>; rel="api-catalog"')
        expect(link).toContain('</llms.txt>; rel="describedby"')
        // The headers of `_headers` (the content security policy) stay on the responses of the assets.
        expect(response.headers.get('x-from-headers-file')).toBe('yes')
    })

    test('the quality values decide', () => {
        expect(wantsMarkdown('text/markdown')).toBe(true)
        expect(wantsMarkdown('text/markdown, text/html;q=0.9')).toBe(true)
        expect(wantsMarkdown('text/html, text/markdown;q=0.5')).toBe(false)
        expect(wantsMarkdown('text/markdown;q=0')).toBe(false)
        expect(wantsMarkdown('*/*')).toBe(false)
        expect(wantsMarkdown(null)).toBe(false)
    })

    test('a Markdown file asked for by its path has the Markdown media type', async () => {
        const response = await get('/index.md')
        expect(response.headers.get('content-type')).toBe('text/markdown; charset=utf-8')
    })
})

describe('status codes', () => {
    test('/team/ answers 301 to /about/', async () => {
        for (const path of Object.keys(MOVED)) {
            const response = await get(path)
            expect(response.status).toBe(301)
            expect(response.headers.get('location')).toBe('/about/')
            expect(response.headers.get('x-content-type-options')).toBe('nosniff')
        }
    })

    test('/elements/ and an unknown path answer 404 from the assets', async () => {
        expect((await get('/elements/')).status).toBe(404)
        expect((await get('/fr/nope/', { accept: 'text/markdown' })).status).toBe(404)
    })
})

describe('the www host', () => {
    const at = (url: string, method = 'GET', init: RequestInit = {}): Promise<Response> => worker.fetch(new Request(url, { method, ...init }), env)

    /** A 301 to the site host, with no body and the security headers of the other redirects. */
    async function expectToSite(response: Response, location: string): Promise<void> {
        expect(response.status).toBe(301)
        expect(response.headers.get('location')).toBe(location)
        expect(new URL(response.headers.get('location') ?? '').host).toBe('developassion.be')
        expect(response.headers.get('x-content-type-options')).toBe('nosniff')
        expect(response.headers.get('strict-transport-security')).toBe('max-age=31536000')
        expect(response.headers.get('x-from-headers-file')).toBeNull()
        expect(await response.text()).toBe('')
    }

    test('the home page on www answers 301 to the home page of the site host', async () => {
        await expectToSite(await at('https://www.developassion.be/'), 'https://developassion.be/')
    })

    test('a deep path keeps its path and its query exactly', async () => {
        await expectToSite(await at('https://www.developassion.be/fr/a-propos/?x=1&y=%2F'), 'https://developassion.be/fr/a-propos/?x=1&y=%2F')
    })

    test('/terms/, a terms PDF file and a moved path redirect to the same path, before the other rules', async () => {
        await expectToSite(await at('https://www.developassion.be/terms/'), 'https://developassion.be/terms/')
        await expectToSite(await at('https://www.developassion.be/ConditionsGeneralesDeveloPassionV2.pdf'), 'https://developassion.be/ConditionsGeneralesDeveloPassionV2.pdf')
        await expectToSite(await at('https://www.developassion.be/team/'), 'https://developassion.be/team/')
        await expectToSite(await at('https://www.developassion.be/about/', 'GET', { headers: { accept: 'text/markdown' } }), 'https://developassion.be/about/')
    })

    test('every method answers 301: HEAD, and POST to /mcp', async () => {
        await expectToSite(await at('https://www.developassion.be/about/', 'HEAD'), 'https://developassion.be/about/')
        const post = await at('https://www.developassion.be/mcp', 'POST', {
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' })
        })
        await expectToSite(post, 'https://developassion.be/mcp')
    })

    test('a path that looks like another host stays on the site host', async () => {
        await expectToSite(await at('https://www.developassion.be//evil.example/x'), 'https://developassion.be//evil.example/x')
        await expectToSite(await at('https://www.developassion.be/a//evil.example'), 'https://developassion.be/a//evil.example')
        // The URL parser turns a backslash into a slash in an https path.
        await expectToSite(await at('https://www.developassion.be/\\evil.example'), 'https://developassion.be//evil.example')
        await expectToSite(await at('https://www.developassion.be/%2F%2Fevil.example'), 'https://developassion.be/%2F%2Fevil.example')
    })

    test('the host compares in lower case and without its port', async () => {
        await expectToSite(await at('https://WWW.DeveloPassion.BE/about/'), 'https://developassion.be/about/')
        await expectToSite(await at('https://www.developassion.be:8443/about/?a=1'), 'https://developassion.be/about/?a=1')
        await expectToSite(await at('http://www.developassion.be/'), 'https://developassion.be/')
    })

    test('no other host is redirected: the bare host, a local run, a look-alike host', async () => {
        const hosts = [
            'https://developassion.be',
            'http://localhost:8787',
            'http://127.0.0.1:8787',
            'https://developassion.example.workers.dev',
            'https://unknown.example',
            'https://www.developassion.be.evil.example',
            'https://wwwdevelopassion.be',
            // A trailing dot is another host name for the rule: it is served as it is, never sent elsewhere.
            'https://www.developassion.be.',
            'https://www.www.developassion.be',
            'https://evil.example.www.developassion.be'
        ]
        for (const host of hosts) {
            const response = await at(`${host}/about/`)
            expect(response.status).toBe(200)
            expect(response.headers.get('location')).toBeNull()
        }
    })
})

describe('discovery files', () => {
    test('the API catalog has the linkset media type and its Link header, also for HEAD', async () => {
        for (const method of ['GET', 'HEAD']) {
            const response = await get('/.well-known/api-catalog', {}, method)
            expect(response.status).toBe(200)
            expect(response.headers.get('content-type')).toBe('application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"')
            expect(response.headers.get('link')).toBe('</.well-known/api-catalog>; rel="api-catalog"')
            expect(response.headers.get('access-control-allow-origin')).toBe('*')
        }
    })

    test('the server card answers as JSON at both paths', async () => {
        for (const path of ['/mcp/server-card', '/.well-known/mcp/server-card.json']) {
            const response = await get(path)
            expect(response.headers.get('content-type')).toBe('application/json')
            expect(((await response.json()) as { serverInfo: { name: string } }).serverInfo.name).toBe('be.developassion/site')
        }
    })
})

interface RpcAnswer {
    jsonrpc: '2.0'
    id: string | number | null
    result?: Record<string, unknown>
    error?: { code: number; message: string; data?: unknown }
}

const legacy = (body: unknown, headers: Record<string, string> = {}, target = worker): Promise<Response> =>
    target.fetch(
        new Request(`${BASE}/mcp`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
            body: JSON.stringify(body)
        }),
        env
    )

const MODERN = '2026-07-28'
const modern = (method: string, params: Record<string, unknown> = {}, headers: Record<string, string> = {}): Promise<Response> =>
    legacy(
        {
            jsonrpc: '2.0',
            id: 7,
            method,
            params: {
                ...params,
                _meta: { 'io.modelcontextprotocol/protocolVersion': MODERN, 'io.modelcontextprotocol/clientCapabilities': {} }
            }
        },
        {
            'mcp-protocol-version': MODERN,
            'mcp-method': method,
            ...(method === 'tools/call' ? { 'mcp-name': String(params['name']) } : {}),
            ...headers
        }
    )

const call = async (name: string, args: Record<string, unknown>): Promise<RpcAnswer> =>
    (await (await legacy({ jsonrpc: '2.0', id: name, method: 'tools/call', params: { name, arguments: args } })).json()) as RpcAnswer

describe('/mcp, legacy clients (initialize)', () => {
    test('initialize answers with the asked version, the tools capability and the server info', async () => {
        const response = await legacy({
            jsonrpc: '2.0',
            id: 1,
            method: 'initialize',
            params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } }
        })
        expect(response.status).toBe(200)
        expect(response.headers.get('content-type')).toBe('application/json')
        expect(response.headers.get('mcp-session-id')).toBeNull()
        const answer = (await response.json()) as RpcAnswer
        expect(answer.result?.['protocolVersion']).toBe('2025-06-18')
        expect(answer.result?.['capabilities']).toEqual({ tools: { listChanged: false } })
        expect((answer.result?.['serverInfo'] as { name: string }).name).toBe('be.developassion/site')
    })

    test('an unknown version gets the latest legacy version', async () => {
        const answer = (await (await legacy({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-01-01' } })).json()) as RpcAnswer
        expect(answer.result?.['protocolVersion']).toBe('2025-11-25')
    })

    test('a notification is accepted with 202 and no body', async () => {
        const response = await legacy({ jsonrpc: '2.0', method: 'notifications/initialized' })
        expect(response.status).toBe(202)
        expect(await response.text()).toBe('')
    })

    test('tools/list gives the read-only tools', async () => {
        const answer = (await (await legacy({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, { 'mcp-protocol-version': '2025-11-25' })).json()) as RpcAnswer
        const tools = answer.result?.['tools'] as { name: string; annotations: Record<string, boolean>; inputSchema: Record<string, unknown> }[]
        expect(tools.map((tool) => tool.name)).toEqual([
            'get_profile',
            'list_services',
            'list_catalog',
            'search_catalog',
            'get_media_kit',
            'get_contact',
            'list_pages'
        ])
        for (const tool of tools) {
            expect(tool.annotations['readOnlyHint']).toBe(true)
            expect(tool.annotations['destructiveHint']).toBe(false)
            expect(tool.inputSchema['additionalProperties']).toBe(false)
        }
    })

    test.each(toolDefinitions().flatMap((tool) => (['en', 'fr'] as const).map((lang) => [tool.name, lang] as const)))(
        '%s answers in %s',
        async (name, lang) => {
            const answer = await call(name, name === 'search_catalog' ? { query: 'obsidian', lang } : { lang })
            expect(answer.error).toBeUndefined()
            expect(answer.result?.['isError']).toBe(false)
            const content = answer.result?.['content'] as { type: string; text: string }[]
            expect(content[0]?.type).toBe('text')
            expect(JSON.parse(content[0]?.text ?? 'null')).toEqual(answer.result?.['structuredContent'])
        }
    )

    test('the tools answer in the asked language', async () => {
        const en = JSON.stringify((await call('list_services', { lang: 'en' })).result)
        const fr = JSON.stringify((await call('list_services', { lang: 'fr' })).result)
        expect(en).toContain('AI adoption for organizations')
        expect(fr).toContain("Adoption de l'IA dans les organisations")
        const profile = JSON.stringify((await call('get_profile', {})).result)
        expect(profile).toContain('BE 0717 561 755')
        expect(profile).toContain('RPM Hainaut, division Charleroi')
        const search = JSON.stringify((await call('search_catalog', { query: 'Starter Kit' })).result)
        expect(search).toContain('obsidian-starter-kit')
    })

    test('bad arguments are a tool error, not a crash', async () => {
        expect((await call('get_profile', { lang: 'de' })).result?.['isError']).toBe(true)
        expect((await call('list_pages', { write: true })).result?.['isError']).toBe(true)
        expect((await call('search_catalog', {})).result?.['isError']).toBe(true)
    })

    test('names that every object inherits are no tool, no argument and no value', async () => {
        // Its own worker: these calls do not count against the limit of the other tests.
        const own = createWorker({ limiter: memoryLimiter({ limit: 1000, period: 60 }) })
        const raw = async (body: string): Promise<RpcAnswer> =>
            (await (await own.fetch(new Request(`${BASE}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json' }, body }), env)).json()) as RpcAnswer
        const call = (name: string, args: Record<string, unknown>): Promise<RpcAnswer> =>
            raw(JSON.stringify({ jsonrpc: '2.0', id: name, method: 'tools/call', params: { name, arguments: args } }))
        const refusal = (answer: RpcAnswer): string => {
            expect(answer.result?.['isError']).toBe(true)
            return JSON.stringify(answer.result?.['content'])
        }
        for (const name of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
            const tool = await call(name, {})
            expect(tool.error?.code).toBe(ERRORS.invalidParams)
            expect(tool.error?.message).toContain(`Unknown tool: ${name}`)
            for (const tool of ['search_catalog', 'list_pages']) {
                const args = tool === 'search_catalog' ? '"query":"obsidian",' : ''
                const answer = await raw(
                    `{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"${tool}","arguments":{${args}"${name}":{"a":1}}}}`
                )
                expect(refusal(answer)).toContain(`Unknown argument \\"${name}\\"`)
            }
            expect(refusal(await call('list_catalog', { family: name }))).toContain('"family\\" must be one of')
            expect(refusal(await call('get_profile', { lang: name }))).toContain('"lang\\" must be one of')
        }
    })

    test('a write attempt is refused: there is no such tool, and no other method than POST', async () => {
        const answer = await call('send_proposal', { message: 'Hello' })
        expect(answer.error?.code).toBe(ERRORS.invalidParams)
        expect(answer.error?.message).toContain('read-only')
        for (const method of ['GET', 'PUT', 'DELETE', 'PATCH']) {
            const response = await worker.fetch(new Request(`${BASE}/mcp`, { method }), env)
            expect(response.status).toBe(405)
            expect(response.headers.get('allow')).toBe('POST')
        }
        const unknown = (await (await legacy({ jsonrpc: '2.0', id: 3, method: 'resources/write', params: {} })).json()) as RpcAnswer
        expect(unknown.error?.code).toBe(ERRORS.methodNotFound)
    })

    test('ping answers an empty result', async () => {
        expect(((await (await legacy({ jsonrpc: '2.0', id: 4, method: 'ping' })).json()) as RpcAnswer).result).toEqual({})
    })
})

describe('/mcp, modern clients (2026-07-28)', () => {
    test('server/discover gives the versions, the capabilities and the server info', async () => {
        const response = await modern('server/discover')
        expect(response.status).toBe(200)
        const result = ((await response.json()) as RpcAnswer).result ?? {}
        expect(result['resultType']).toBe('complete')
        expect(result['supportedVersions']).toEqual([...MCP_VERSIONS])
        expect(result['cacheScope']).toBe('public')
        expect((result['_meta'] as Record<string, { name: string }>)['io.modelcontextprotocol/serverInfo']?.name).toBe('be.developassion/site')
    })

    test('tools/list and tools/call', async () => {
        const list = ((await (await modern('tools/list')).json()) as RpcAnswer).result ?? {}
        expect(list['resultType']).toBe('complete')
        expect((list['tools'] as unknown[]).length).toBe(toolDefinitions().length)
        const result = ((await (await modern('tools/call', { name: 'get_contact', arguments: { lang: 'fr' } })).json()) as RpcAnswer).result ?? {}
        expect(result['resultType']).toBe('complete')
        expect(JSON.stringify(result['structuredContent'])).toContain('sebastien@developassion.be')
    })

    test('a header that does not match the body is refused (400, -32020)', async () => {
        const response = await modern('tools/call', { name: 'get_contact', arguments: {} }, { 'mcp-name': 'get_profile' })
        expect(response.status).toBe(400)
        expect(((await response.json()) as RpcAnswer).error?.code).toBe(ERRORS.headerMismatch)
        const missing = await modern('tools/list', {}, { 'mcp-method': '' })
        expect(missing.status).toBe(400)
    })

    test('an unsupported modern version is refused with the supported list', async () => {
        const response = await legacy(
            {
                jsonrpc: '2.0',
                id: 1,
                method: 'tools/list',
                params: { _meta: { 'io.modelcontextprotocol/protocolVersion': '2099-01-01', 'io.modelcontextprotocol/clientCapabilities': {} } }
            },
            { 'mcp-protocol-version': '2099-01-01', 'mcp-method': 'tools/list' }
        )
        expect(response.status).toBe(400)
        const answer = (await response.json()) as RpcAnswer
        expect(answer.error?.code).toBe(ERRORS.unsupportedVersion)
        expect(answer.error?.data).toEqual({ supported: [...MCP_VERSIONS] })
    })

    test('an unknown method answers 404 with -32601', async () => {
        const response = await modern('resources/list')
        expect(response.status).toBe(404)
        expect(((await response.json()) as RpcAnswer).error?.code).toBe(ERRORS.methodNotFound)
    })
})

describe('/mcp, transport rules', () => {
    test('a body that is not JSON, a batch and a wrong media type are refused', async () => {
        const raw = await worker.fetch(new Request(`${BASE}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' }), env)
        expect(raw.status).toBe(400)
        expect(((await raw.json()) as RpcAnswer).error?.code).toBe(ERRORS.parse)
        expect((await legacy([{ jsonrpc: '2.0', id: 1, method: 'ping' }])).status).toBe(400)
        const text = await worker.fetch(new Request(`${BASE}/mcp`, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: '{}' }), env)
        expect(text.status).toBe(415)
    })

    test('a body over 64 KB is refused with 413 before it is read: by its content-length, or by a byte count', async () => {
        /** A streamed body of `chunks` pieces of 1 KB; `pulled` counts the pieces read. */
        const streamed = (chunks: number, headers: Record<string, string> = {}): { request: Request; pulled: () => number } => {
            let pulled = 0
            const piece = new TextEncoder().encode(' '.repeat(1024))
            const body = new ReadableStream<Uint8Array>(
                {
                    pull(controller) {
                        pulled += 1
                        controller.enqueue(piece)
                        if (pulled >= chunks) controller.close()
                    }
                },
                { highWaterMark: 0 }
            )
            const request = new Request(`${BASE}/mcp`, {
                method: 'POST',
                headers: { 'content-type': 'application/json', ...headers },
                body,
                duplex: 'half'
            } as RequestInit)
            return { request, pulled: () => pulled }
        }
        const status = async (request: Request): Promise<number> => (await worker.fetch(request, env)).status

        // A content-length over the limit: 413 at once, no byte read.
        const declared = streamed(1024, { 'content-length': String(1024 * 1024) })
        expect(await status(declared.request)).toBe(413)
        expect(declared.pulled()).toBe(0)
        // No content-length: the count stops at the limit.
        const chunked = streamed(1024)
        expect(await status(chunked.request)).toBe(413)
        expect(chunked.pulled()).toBeLessThanOrEqual(65)
        // A false content-length: the same.
        const lying = streamed(1024, { 'content-length': '10' })
        expect(await status(lying.request)).toBe(413)
        expect(lying.pulled()).toBeLessThanOrEqual(65)
        // The limit is in bytes: 64 KB of white space around a message is served.
        const padded = `${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' })}${' '.repeat(64 * 1024 - 40)}`
        const fits = await worker.fetch(new Request(`${BASE}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: padded }), env)
        expect(fits.status).toBe(200)
        const multiByte = `"${'é'.repeat(33 * 1024)}"`
        const over = await worker.fetch(new Request(`${BASE}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: multiByte }), env)
        expect(over.status).toBe(413)
        expect(((await over.json()) as RpcAnswer).error?.message).toBe('The message is too long.')
    })

    test('a body that fails while it is read answers 400 with a JSON-RPC error', async () => {
        let pulled = 0
        const body = new ReadableStream<Uint8Array>({
            pull(controller) {
                pulled += 1
                if (pulled === 1) controller.enqueue(new TextEncoder().encode('{"jsonrpc":'))
                else controller.error(new Error('connection reset'))
            }
        })
        const own = createWorker({ limiter: memoryLimiter({ limit: 1000, period: 60 }) })
        const response = await own.fetch(
            new Request(`${BASE}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json' }, body, duplex: 'half' } as RequestInit),
            env
        )
        expect(response.status).toBe(400)
        expect(response.headers.get('content-type')).toBe('application/json')
        const answer = (await response.json()) as RpcAnswer
        expect(answer.error?.code).toBe(ERRORS.invalidRequest)
        expect(answer.error?.message).toBe('The body could not be read.')
    })

    test('the rate limit runs before the body is read', async () => {
        let pulled = 0
        const body = new ReadableStream<Uint8Array>(
            {
                pull(controller) {
                    pulled += 1
                    controller.enqueue(new TextEncoder().encode('{}'))
                    controller.close()
                }
            },
            { highWaterMark: 0 }
        )
        const blocked: RateLimiter = { limit: () => Promise.resolve({ success: false }) }
        const response = await worker.fetch(
            new Request(`${BASE}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json' }, body, duplex: 'half' } as RequestInit),
            { ...env, MCP_RATE_LIMITER: blocked }
        )
        expect(response.status).toBe(429)
        expect(pulled).toBe(0)
    })

    test('a request from another site is refused (403); the site itself and agents with no Origin are served', async () => {
        expect((await legacy({ jsonrpc: '2.0', id: 1, method: 'ping' }, { origin: 'https://evil.example' })).status).toBe(403)
        expect((await legacy({ jsonrpc: '2.0', id: 1, method: 'ping' }, { origin: BASE })).status).toBe(200)
        expect((await legacy({ jsonrpc: '2.0', id: 1, method: 'ping' })).status).toBe(200)
    })

    test('the answers carry their own security headers and are not cached', async () => {
        const response = await legacy({ jsonrpc: '2.0', id: 1, method: 'ping' })
        expect(response.headers.get('content-security-policy')).toContain("default-src 'none'")
        expect(response.headers.get('x-content-type-options')).toBe('nosniff')
        expect(response.headers.get('cache-control')).toBe('no-store')
    })

    test('the rate limit answers 429 with Retry-After, for each client', async () => {
        const limited = createWorker({ limiter: memoryLimiter({ limit: 2, period: 60 }) })
        const ping = (ip: string): Promise<Response> => legacy({ jsonrpc: '2.0', id: 1, method: 'ping' }, { 'cf-connecting-ip': ip }, limited)
        expect((await ping('203.0.113.9')).status).toBe(200)
        expect((await ping('203.0.113.9')).status).toBe(200)
        const third = await ping('203.0.113.9')
        expect(third.status).toBe(429)
        expect(third.headers.get('retry-after')).toBe('60')
        expect((await ping('198.51.100.1')).status).toBe(200)
    })

    test('the fallback limit drops its oldest clients when it is full, and keeps the count of the recent ones', async () => {
        const limiter = memoryLimiter({ limit: 2, period: 60 }, () => 0)
        for (let index = 0; index < 10_000; index += 1) await limiter.limit({ key: `old:${String(index)}` })
        expect((await limiter.limit({ key: 'recent' })).success).toBe(true)
        expect((await limiter.limit({ key: 'recent' })).success).toBe(true)
        // New clients past the size limit push the oldest ones out, not every count.
        for (let index = 0; index < 100; index += 1) await limiter.limit({ key: `new:${String(index)}` })
        expect((await limiter.limit({ key: 'recent' })).success).toBe(false)
    })

    test('the binding of the host is used when it is there', async () => {
        const keys: string[] = []
        const binding: RateLimiter = {
            limit({ key }) {
                keys.push(key)
                return Promise.resolve({ success: false })
            }
        }
        const response = await worker.fetch(
            new Request(`${BASE}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '2001:db8:1:2:3:4:5:6' }, body: '{}' }),
            { ...env, MCP_RATE_LIMITER: binding }
        )
        expect(response.status).toBe(429)
        expect(keys).toEqual(['mcp:2001:db8:1:2::/64'])
    })

    test('the client key groups an IPv6 /64 and keeps an IPv4 address', () => {
        expect(clientKey('203.0.113.9')).toBe('203.0.113.9')
        expect(clientKey('::ffff:203.0.113.9')).toBe('203.0.113.9')
        expect(clientKey('2001:db8::1')).toBe('2001:db8:0:0::/64')
        expect(clientKey('not an address')).toBeUndefined()
    })
})

describe('/mcp, a service whose switch is off', () => {
    test('is in no answer', async () => {
        const off = createWorker({
            sources: { ...DEFAULT_SOURCES, services: SERVICES.map((service) => (service.id === 'ai-adoption' ? { ...service, enabled: false } : service)) }
        })
        const answer = (await (
            await legacy({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'list_services', arguments: {} } }, {}, off)
        ).json()) as RpcAnswer
        const text = JSON.stringify(answer.result)
        expect(text).not.toContain('"ai-adoption"')
        expect(text).toContain('"pkm-coaching"')
    })
})
