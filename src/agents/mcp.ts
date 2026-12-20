// The MCP endpoint (`/mcp`): Streamable HTTP, stateless, read-only, no
// sign-in. One JSON-RPC message per POST, answered with `application/json`
// (no event stream, no session id).
//
// It serves two eras of the protocol on the same endpoint, as the revision
// 2026-07-28 allows ("dual-era"):
// 1. modern (2026-07-28): each request carries its version and the client
//    capabilities in `_meta`, with the headers `MCP-Protocol-Version`,
//    `Mcp-Method` and `Mcp-Name`; `server/discover` describes the server;
// 2. legacy (2025-11-25, 2025-06-18, 2025-03-26): `initialize`, then
//    `tools/list` and `tools/call`. The server keeps no session, so the
//    `initialize` answer is all a legacy client needs.
// The HTTP part (method, origin, rate limit) is in the Worker.

import { AGENTS_COPY } from '../copy/agents.ts'
import { MCP_VERSIONS, MODERN_VERSIONS, serverInfo } from './discovery.ts'
import { runTool, toolDefinitions, type ToolContext } from './mcp-tools.ts'

const META_VERSION = 'io.modelcontextprotocol/protocolVersion'
const META_CAPABILITIES = 'io.modelcontextprotocol/clientCapabilities'
const META_SERVER_INFO = 'io.modelcontextprotocol/serverInfo'

export const LEGACY_VERSIONS: readonly string[] = MCP_VERSIONS.filter((version) => !MODERN_VERSIONS.includes(version))
/** The legacy version that a legacy client gets when it asks for one this server does not know. */
const LATEST_LEGACY = LEGACY_VERSIONS[0] ?? '2025-11-25'
/** How long a client may keep the list of tools and the discovery answer: one hour. */
const TTL_MS = 3_600_000

export const ERRORS = {
    parse: -32700,
    invalidRequest: -32600,
    methodNotFound: -32601,
    invalidParams: -32602,
    internal: -32603,
    headerMismatch: -32020,
    unsupportedVersion: -32022
} as const

type Id = string | number | null

interface Answer {
    readonly status: number
    readonly body?: unknown
}

const error = (id: Id, code: number, message: string, data?: unknown, status = 200): Answer => ({
    status,
    body: { jsonrpc: '2.0', id, error: { code, message, ...(data === undefined ? {} : { data }) } }
})
const result = (id: Id, value: unknown): Answer => ({ status: 200, body: { jsonrpc: '2.0', id, result: value } })

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const READ_ONLY =
    'This server is read-only: it has no tool that writes, sends or changes anything. Call tools/list for the tools, or write to the address of get_contact.'

/** The instructions of the server: what it holds and how to read it. */
function instructions(): string {
    return [
        'Read-only facts about Sébastien Dubois and his company DeveloPassion, from the data of developassion.be.',
        'Each tool takes lang: "en" or "fr".',
        AGENTS_COPY.en.unconfirmedNotice
    ].join(' ')
}

/** The answer of a tool call: the data as structured content and as JSON text, or the refusal as a tool error. */
function callTool(id: Id, params: Record<string, unknown>, context: ToolContext, modern: boolean): Answer {
    const name = params['name']
    const args = params['arguments'] ?? {}
    if (typeof name !== 'string') return error(id, ERRORS.invalidParams, 'tools/call needs params.name')
    if (!isRecord(args)) return error(id, ERRORS.invalidParams, 'params.arguments must be an object')
    const outcome = runTool(name, args, context)
    if (outcome === undefined) return error(id, ERRORS.invalidParams, `Unknown tool: ${name}. ${READ_ONLY}`)
    const extra = modern ? { resultType: 'complete' } : {}
    if ('refused' in outcome) {
        return result(id, { ...extra, content: [{ type: 'text', text: outcome.refused }], isError: true })
    }
    return result(id, {
        ...extra,
        content: [{ type: 'text', text: JSON.stringify(outcome.data, null, 2) }],
        structuredContent: outcome.data,
        isError: false
    })
}

/** The headers of a request that the modern revision checks, by lower-case name. */
export type RequestHeaders = Readonly<{ get(name: string): string | null }>

/** Answers one JSON-RPC message (already parsed). `undefined`: a notification, accepted (202, no body). */
export function answerMessage(message: unknown, headers: RequestHeaders, context: ToolContext): Answer | undefined {
    if (Array.isArray(message)) {
        return error(null, ERRORS.invalidRequest, 'Batches are not supported: send one JSON-RPC message per request.', undefined, 400)
    }
    if (!isRecord(message) || message['jsonrpc'] !== '2.0' || typeof message['method'] !== 'string') {
        // A response from a client (`result` or `error` with an id) is accepted and ignored.
        if (isRecord(message) && message['jsonrpc'] === '2.0' && (Object.hasOwn(message, 'result') || Object.hasOwn(message, 'error'))) return undefined
        return error(null, ERRORS.invalidRequest, 'Invalid JSON-RPC request.', undefined, 400)
    }
    const method = message['method']
    const hasId = Object.hasOwn(message, 'id')
    const rawId = message['id']
    if (hasId && typeof rawId !== 'string' && typeof rawId !== 'number') {
        return error(null, ERRORS.invalidRequest, 'The id must be a string or a number.', undefined, 400)
    }
    if (!hasId) return undefined
    const id = rawId as string | number
    const params = message['params'] ?? {}
    if (!isRecord(params)) return error(id, ERRORS.invalidParams, 'params must be an object', undefined, 400)

    const meta = isRecord(params['_meta']) ? params['_meta'] : {}
    const headerVersion = headers.get('mcp-protocol-version')
    const metaVersion = meta[META_VERSION]
    const modern =
        method !== 'initialize' &&
        (metaVersion !== undefined || (headerVersion !== null && MODERN_VERSIONS.includes(headerVersion)))

    if (modern) {
        if (typeof metaVersion !== 'string' || !isRecord(meta[META_CAPABILITIES])) {
            return error(id, ERRORS.invalidParams, `A modern request needs _meta["${META_VERSION}"] and _meta["${META_CAPABILITIES}"].`, undefined, 400)
        }
        if (!MODERN_VERSIONS.includes(metaVersion)) {
            return error(id, ERRORS.unsupportedVersion, `Unsupported protocol version: ${metaVersion}`, { supported: [...MCP_VERSIONS] }, 400)
        }
        if (headerVersion !== metaVersion) {
            return error(id, ERRORS.headerMismatch, 'Header mismatch: MCP-Protocol-Version must equal the version of _meta.', undefined, 400)
        }
        if (headers.get('mcp-method') !== method) {
            return error(id, ERRORS.headerMismatch, 'Header mismatch: Mcp-Method must equal the method of the body.', undefined, 400)
        }
        if (method === 'tools/call' && headers.get('mcp-name') !== params['name']) {
            return error(id, ERRORS.headerMismatch, 'Header mismatch: Mcp-Name must equal params.name.', undefined, 400)
        }
        switch (method) {
            case 'server/discover':
                return result(id, {
                    resultType: 'complete',
                    supportedVersions: [...MCP_VERSIONS],
                    capabilities: { tools: { listChanged: false } },
                    instructions: instructions(),
                    ttlMs: TTL_MS,
                    cacheScope: 'public',
                    _meta: { [META_SERVER_INFO]: serverInfo() }
                })
            case 'tools/list':
                return result(id, { resultType: 'complete', tools: toolDefinitions(), ttlMs: TTL_MS, cacheScope: 'public' })
            case 'tools/call':
                return callTool(id, params, context, true)
            default:
                return error(id, ERRORS.methodNotFound, `Method not found: ${method}`, undefined, 404)
        }
    }

    if (method !== 'initialize' && headerVersion !== null && !LEGACY_VERSIONS.includes(headerVersion)) {
        return error(id, ERRORS.invalidRequest, `Unsupported protocol version: ${headerVersion}`, { supported: [...MCP_VERSIONS] }, 400)
    }
    switch (method) {
        case 'initialize': {
            const asked = params['protocolVersion']
            const version = typeof asked === 'string' && LEGACY_VERSIONS.includes(asked) ? asked : LATEST_LEGACY
            return result(id, {
                protocolVersion: version,
                capabilities: { tools: { listChanged: false } },
                serverInfo: serverInfo(),
                instructions: instructions()
            })
        }
        case 'ping':
            return result(id, {})
        case 'tools/list':
            return result(id, { tools: toolDefinitions() })
        case 'tools/call':
            return callTool(id, params, context, false)
        default:
            return error(id, ERRORS.methodNotFound, `Method not found: ${method}`)
    }
}

/** The largest body of a message, in bytes. */
export const MAX_BODY_BYTES = 64 * 1024

/**
 * The body of a request as text, or `undefined` when it is over `limit`
 * bytes. A `content-length` over the limit is refused before any byte is
 * read; any other body is read through a byte count that stops at the limit,
 * so that a body with no or a false `content-length` is never taken in whole.
 */
export async function readBody(request: Request, limit = MAX_BODY_BYTES): Promise<string | undefined> {
    const declared = request.headers.get('content-length')?.trim()
    if (declared !== undefined && /^\d+$/u.test(declared) && Number(declared) > limit) return undefined
    if (request.body === null) return ''
    const reader = request.body.getReader()
    const chunks: Uint8Array[] = []
    let size = 0
    for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        size += value.byteLength
        if (size > limit) {
            await reader.cancel()
            return undefined
        }
        chunks.push(value)
    }
    const bytes = new Uint8Array(size)
    let at = 0
    for (const chunk of chunks) {
        bytes.set(chunk, at)
        at += chunk.byteLength
    }
    return new TextDecoder().decode(bytes)
}

/** The answer of a POST to `/mcp`: the body is read and parsed here. */
export async function answerPost(request: Request, context: ToolContext): Promise<Answer | undefined> {
    const type = request.headers.get('content-type') ?? ''
    if (!/^application\/json\b/iu.test(type)) {
        return error(null, ERRORS.invalidRequest, 'Send the message as Content-Type: application/json.', undefined, 415)
    }
    let raw: string | undefined
    try {
        raw = await readBody(request)
    } catch {
        // The client went away or its body stream failed midway.
        return error(null, ERRORS.invalidRequest, 'The body could not be read.', undefined, 400)
    }
    if (raw === undefined) return error(null, ERRORS.invalidRequest, 'The message is too long.', undefined, 413)
    let message: unknown
    try {
        message = JSON.parse(raw)
    } catch {
        return error(null, ERRORS.parse, 'Parse error: the body is not JSON.', undefined, 400)
    }
    return answerMessage(message, request.headers, context)
}
