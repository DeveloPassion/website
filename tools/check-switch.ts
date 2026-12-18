#!/usr/bin/env bun
/**
 * Checks the switch of developassion.be from the old Netlify site to the new site.
 * Read-only: sends GET and HEAD requests and DNS-over-HTTPS queries only.
 *
 * Usage:
 *   bun tools/check-switch.ts [--target https://developassion.be] [--phase before|after] [--json]
 *   bun tools/check-switch.ts --save-dns-snapshot
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SITE_ORIGIN } from '../src/site.ts'

// ---------- types ----------

export type Phase = 'before' | 'after'
export type Status = 'PASS' | 'FAIL' | 'SKIP'

export interface Args {
    target: string
    phase: Phase
    json: boolean
    saveDnsSnapshot: boolean
}

export interface CheckResult {
    id: number
    name: string
    status: Status
    reason: string
}

export interface DnsRecords {
    MX: string[]
    SPF: string[]
    DMARC: string[]
    DKIM: Record<string, string[]>
}

export interface DnsSnapshot {
    domain: string
    savedAt: string
    dkimSelectors: string[]
    records: DnsRecords
}

/** The production host: the canonical origin of the site. */
export const DEFAULT_TARGET = SITE_ORIGIN
export const MANUAL_STEP = 'Send one test mail to sebastien@developassion.be and one from it'
export const AFTER_ONLY_REASON = 'expected after the switch'

// ---------- pure parts ----------

export function parseArgs(argv: string[]): Args {
    const args: Args = { target: DEFAULT_TARGET, phase: 'before', json: false, saveDnsSnapshot: false }
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i]!
        const value = (): string => {
            const v = argv[++i]
            if (v === undefined || v.startsWith('--')) throw new Error(`Missing value for ${a}`)
            return v
        }
        if (a === '--target') args.target = value()
        else if (a.startsWith('--target=')) args.target = a.slice(9)
        else if (a === '--phase') args.phase = value() as Phase
        else if (a.startsWith('--phase=')) args.phase = a.slice(8) as Phase
        else if (a === '--json') args.json = true
        else if (a === '--save-dns-snapshot') args.saveDnsSnapshot = true
        else throw new Error(`Unknown argument: ${a}`)
    }
    if (args.phase !== 'before' && args.phase !== 'after') {
        throw new Error(`--phase must be before or after, got: ${args.phase}`)
    }
    try {
        const u = new URL(args.target)
        if (u.protocol !== 'https:' && !(u.protocol === 'http:' && isLocalHost(u.hostname))) throw new Error('not https')
        args.target = u.origin
    } catch {
        throw new Error(`--target must be an https URL, or http on localhost, got: ${args.target}`)
    }
    return args
}

/** A host of the local machine: `bun run preview` serves the built site there over http. */
export function isLocalHost(hostname: string): boolean {
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]'
}

export const LOCAL_HOST_REASON = 'a local run is not served by Cloudflare'

export function sha256Hex(data: Uint8Array | string): string {
    return createHash('sha256').update(data).digest('hex')
}

export function compareHashes(expected: string, actual: string): { ok: boolean; reason: string } {
    return expected === actual
        ? { ok: true, reason: `sha256 ${expected.slice(0, 12)}... matches the repository` }
        : { ok: false, reason: `sha256 differs: repository ${expected.slice(0, 12)}..., site ${actual.slice(0, 12)}...` }
}

export function sameText(a: string, b: string): boolean {
    return a.replace(/\r\n/g, '\n').trim() === b.replace(/\r\n/g, '\n').trim()
}

/** Strips the quotes of a TXT answer and joins multi-string answers. */
export function normalizeTxt(data: string): string {
    const parts = [...data.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]!)
    return parts.length > 0 ? parts.join('') : data.trim()
}

export function normalizeMx(data: string): string {
    return data.trim().toLowerCase().replace(/\.$/, '').replace(/\s+/g, ' ')
}

export function sortedUnique(list: string[]): string[] {
    return [...new Set(list)].sort()
}

export interface DnsAnswer {
    type: number
    data: string
}

/** Builds the record sets of a snapshot from raw DoH answers. */
export function buildRecords(
    mx: DnsAnswer[],
    txt: DnsAnswer[],
    dmarc: DnsAnswer[],
    dkim: Record<string, DnsAnswer[]>
): DnsRecords {
    const txts = (l: DnsAnswer[]) => l.filter((a) => a.type === 16).map((a) => normalizeTxt(a.data))
    return {
        MX: sortedUnique(mx.filter((a) => a.type === 15).map((a) => normalizeMx(a.data))),
        SPF: sortedUnique(txts(txt).filter((t) => t.toLowerCase().startsWith('v=spf1'))),
        DMARC: sortedUnique(txts(dmarc).filter((t) => t.toLowerCase().startsWith('v=dmarc1'))),
        DKIM: Object.fromEntries(Object.entries(dkim).map(([s, l]) => [s, sortedUnique(txts(l))]))
    }
}

export interface DnsDiff {
    kind: string
    missing: string[]
    added: string[]
}

export function compareDns(expected: DnsRecords, actual: DnsRecords, selectors: string[]): DnsDiff[] {
    const diffs: DnsDiff[] = []
    const cmp = (kind: string, e: string[], a: string[]) => {
        const missing = e.filter((x) => !a.includes(x))
        const added = a.filter((x) => !e.includes(x))
        if (missing.length || added.length) diffs.push({ kind, missing, added })
    }
    cmp('MX', expected.MX, actual.MX)
    cmp('SPF', expected.SPF, actual.SPF)
    cmp('DMARC', expected.DMARC, actual.DMARC)
    for (const s of selectors) cmp(`DKIM ${s}`, expected.DKIM[s] ?? [], actual.DKIM[s] ?? [])
    return diffs
}

export function describeDiffs(diffs: DnsDiff[]): string {
    return diffs
        .map((d) => `${d.kind}: missing [${d.missing.join(' | ')}], added [${d.added.join(' | ')}]`)
        .join('; ')
}

export function hasHreflangPair(html: string): boolean {
    const langs = new Set<string>()
    for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
        const tag = m[0]
        if (!/rel=["']?alternate["']?/i.test(tag)) continue
        const h = /hreflang=["']?([A-Za-z-]+)["']?/i.exec(tag)
        if (h) langs.add(h[1]!.toLowerCase())
    }
    const hasEn = [...langs].some((l) => l === 'en' || l.startsWith('en-'))
    const hasFr = [...langs].some((l) => l === 'fr' || l.startsWith('fr-'))
    return hasEn && hasFr
}

export function hasHtmlLang(html: string, lang: string): boolean {
    const m = /<html\b[^>]*\blang=["']?([A-Za-z-]+)["']?/i.exec(html)
    return !!m && m[1]!.toLowerCase().split('-')[0] === lang
}

export function hasOrganizationId(html: string, id: string): boolean {
    for (const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
        const body = m[1]!
        try {
            if (JSON.stringify(JSON.parse(body)).includes(`"@id":"${id}"`)) return true
        } catch {
            if (body.includes(id)) return true
        }
    }
    return false
}

export function hasContentSignal(text: string): boolean {
    return /^\s*content-signal\s*:/im.test(text)
}

export function fromCloudflareNotNetlify(headers: Record<string, string>): { ok: boolean; reason: string } {
    const h = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]))
    const problems: string[] = []
    if (!/cloudflare/i.test(h['server'] ?? '')) problems.push(`server is "${h['server'] ?? 'absent'}"`)
    if (h['x-nf-request-id']) problems.push('x-nf-request-id is present (Netlify)')
    if (/netlify/i.test(`${h['server'] ?? ''} ${h['cache-status'] ?? ''}`)) problems.push('Netlify named in server or cache-status')
    return problems.length
        ? { ok: false, reason: problems.join('; ') }
        : { ok: true, reason: 'server is cloudflare, no Netlify header' }
}

export function pass(id: number, name: string, reason: string): CheckResult {
    return { id, name, status: 'PASS', reason }
}
export function fail(id: number, name: string, reason: string): CheckResult {
    return { id, name, status: 'FAIL', reason }
}
export function skip(id: number, name: string, reason: string): CheckResult {
    return { id, name, status: 'SKIP', reason }
}
export function result(id: number, name: string, ok: boolean, reason: string): CheckResult {
    return ok ? pass(id, name, reason) : fail(id, name, reason)
}

/** Merges the sub-checks of one group: FAIL if any fails, else PASS. */
export function group(id: number, name: string, parts: { ok: boolean; reason: string }[]): CheckResult {
    const failed = parts.filter((p) => !p.ok)
    return failed.length
        ? fail(id, name, failed.map((p) => p.reason).join('; '))
        : pass(id, name, parts.map((p) => p.reason).join('; '))
}

export function exitCode(results: CheckResult[]): number {
    return results.some((r) => r.status === 'FAIL') ? 1 : 0
}

export function buildReport(results: CheckResult[], opts: { target: string; phase: Phase; json: boolean }): string {
    const count = (s: Status) => results.filter((r) => r.status === s).length
    const summary = { pass: count('PASS'), fail: count('FAIL'), skip: count('SKIP') }
    if (opts.json) {
        return JSON.stringify({ target: opts.target, phase: opts.phase, summary, manualStep: MANUAL_STEP, results }, null, 2)
    }
    const lines = [`Switch check: ${opts.target} (phase ${opts.phase})`, '']
    for (const r of results) lines.push(`${r.status}  ${String(r.id).padStart(2)}. ${r.name}: ${r.reason}`)
    lines.push('', `${summary.pass} PASS, ${summary.fail} FAIL, ${summary.skip} SKIP`)
    lines.push('', `Manual step: ${MANUAL_STEP}`)
    return lines.join('\n')
}

// ---------- thin network part ----------

interface Resp {
    status: number
    url: string
    headers: Record<string, string>
    body: Uint8Array
    error?: string
}

async function http(url: string, opts: { follow?: boolean; method?: 'GET' | 'HEAD' } = {}): Promise<Resp> {
    try {
        const r = await fetch(url, {
            method: opts.method ?? 'GET',
            redirect: opts.follow ? 'follow' : 'manual',
            headers: { 'user-agent': 'developassion-check-switch/1.0', accept: '*/*' }
        })
        const headers: Record<string, string> = {}
        r.headers.forEach((v, k) => (headers[k.toLowerCase()] = v))
        const body = opts.method === 'HEAD' ? new Uint8Array() : new Uint8Array(await r.arrayBuffer())
        return { status: r.status, url: r.url || url, headers, body }
    } catch (e) {
        return { status: 0, url, headers: {}, body: new Uint8Array(), error: String(e) }
    }
}

const text = (r: Resp) => new TextDecoder().decode(r.body)

async function doh(name: string, type: string): Promise<DnsAnswer[]> {
    const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, {
        headers: { accept: 'application/dns-json' }
    })
    if (!r.ok) throw new Error(`DoH ${name} ${type}: HTTP ${r.status}`)
    const j = (await r.json()) as { Status: number; Answer?: DnsAnswer[] }
    if (j.Status !== 0 && j.Status !== 3) throw new Error(`DoH ${name} ${type}: status ${j.Status}`)
    return j.Answer ?? []
}

export async function readDnsRecords(domain: string, selectors: string[]): Promise<DnsRecords> {
    const dkim: Record<string, DnsAnswer[]> = {}
    for (const s of selectors) dkim[s] = await doh(`${s}._domainkey.${domain}`, 'TXT')
    return buildRecords(await doh(domain, 'MX'), await doh(domain, 'TXT'), await doh(`_dmarc.${domain}`, 'TXT'), dkim)
}

// ---------- repository files ----------

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..')
export const SNAPSHOT_PATH = join(here, 'check-switch.dns-snapshot.json')

function repoFile(rel: string): string | undefined {
    for (const dir of ['static', 'public']) {
        const p = join(repoRoot, dir, rel)
        if (existsSync(p)) return p
    }
    return undefined
}

function loadSnapshot(): DnsSnapshot | undefined {
    return existsSync(SNAPSHOT_PATH) ? (JSON.parse(readFileSync(SNAPSHOT_PATH, 'utf8')) as DnsSnapshot) : undefined
}

// ---------- the checks ----------

async function checkPdf(_id: number, base: string, name: string): Promise<{ ok: boolean; reason: string }> {
    const file = repoFile(name)
    if (!file) return { ok: false, reason: `${name}: not found in static/ or public/` }
    const r = await http(`${base}/${name}`, { follow: true })
    if (r.status !== 200) return { ok: false, reason: `${name}: status ${r.status}${r.error ? ' ' + r.error : ''}` }
    const ct = r.headers['content-type'] ?? ''
    if (!/^application\/pdf/i.test(ct)) return { ok: false, reason: `${name}: content-type "${ct}"` }
    const c = compareHashes(sha256Hex(readFileSync(file)), sha256Hex(r.body))
    return { ok: c.ok, reason: `${name}: ${c.reason}` }
}

async function runChecks(args: Args): Promise<CheckResult[]> {
    const base = args.target
    const host = new URL(base).hostname
    const prod = base === DEFAULT_TARGET
    const after = args.phase === 'after'
    const out: CheckResult[] = []
    const afterOnly = (id: number, name: string, run: () => Promise<CheckResult>) =>
        after ? run() : Promise.resolve(skip(id, name, AFTER_ONLY_REASON))

    // 1
    {
        const name = '/terms/ and its variants'
        const parts: { ok: boolean; reason: string }[] = []
        const t = await http(`${base}/terms/`)
        parts.push({ ok: t.status === 200, reason: `/terms/ status ${t.status}` })
        const noSlash = await http(`${base}/terms`, { follow: true })
        parts.push({ ok: noSlash.status === 200, reason: `/terms reaches status ${noSlash.status}` })
        if (prod) {
            const www = await http(`https://www.${host}/terms/`, { follow: true })
            parts.push({ ok: www.status === 200, reason: `www reaches status ${www.status}` })
        }
        out.push(group(1, name, parts))
    }
    // 2
    out.push(
        group(2, 'Terms PDF files identical to the repository', [
            await checkPdf(2, base, 'ConditionsGeneralesDeveloPassionV2.pdf'),
            await checkPdf(2, base, 'ConditionsGeneralesDeveloPassionV1.pdf')
        ])
    )
    // 3
    {
        const name = 'Funding manifest identical to the repository'
        const file = repoFile('.well-known/funding-manifest-urls')
        const r = await http(`${base}/.well-known/funding-manifest-urls`, { follow: true })
        if (!file) out.push(fail(3, name, 'repository file not found'))
        else if (r.status !== 200) out.push(fail(3, name, `status ${r.status}`))
        else {
            const same = sameText(readFileSync(file, 'utf8'), text(r))
            out.push(result(3, name, same, same ? 'status 200, same content' : 'content differs from the repository'))
        }
    }
    // 4
    {
        const parts: { ok: boolean; reason: string }[] = []
        for (const p of ['/about/', '/services/']) {
            const r = await http(`${base}${p}`)
            parts.push({ ok: r.status === 200, reason: `${p} status ${r.status}` })
        }
        out.push(group(4, '/about/ and /services/', parts))
    }
    // 5
    {
        const name = 'Home page over HTTPS, http and www redirect to it'
        const home = await http(`${base}/`)
        const parts = [{ ok: home.status === 200, reason: `home status ${home.status}` }]
        if (prod) {
            for (const [label, url] of [['http', `http://${host}/`], ['www', `https://www.${host}/`]] as const) {
                const r = await http(url, { follow: true })
                const ok = r.status === 200 && r.url === `${base}/`
                parts.push({ ok, reason: `${label} ends at ${r.url} (${r.status})` })
            }
        } else parts.push({ ok: true, reason: 'http and www skipped: not the production host' })
        out.push(group(5, name, parts))
    }
    // 6
    {
        const name = 'Mail DNS records equal the snapshot'
        const snap = loadSnapshot()
        if (!snap) out.push(fail(6, name, `no snapshot at tools/check-switch.dns-snapshot.json: run --save-dns-snapshot`))
        else {
            try {
                const actual = await readDnsRecords(snap.domain, snap.dkimSelectors)
                const diffs = compareDns(snap.records, actual, snap.dkimSelectors)
                out.push(
                    diffs.length
                        ? fail(6, name, describeDiffs(diffs))
                        : pass(6, name, `MX, SPF, DMARC${snap.dkimSelectors.length ? ', DKIM ' + snap.dkimSelectors.join(',') : ''} equal the snapshot of ${snap.savedAt}`)
                )
            } catch (e) {
                out.push(fail(6, name, String(e)))
            }
        }
    }
    // 7
    out.push(
        await afterOnly(7, 'French mirror and hreflang', async () => {
            const fr = await http(`${base}/fr/`)
            const home = await http(`${base}/`)
            return group(7, 'French mirror and hreflang', [
                { ok: fr.status === 200, reason: `/fr/ status ${fr.status}` },
                { ok: hasHtmlLang(text(fr), 'fr'), reason: hasHtmlLang(text(fr), 'fr') ? '/fr/ has lang="fr"' : '/fr/ lacks lang="fr"' },
                { ok: hasHreflangPair(text(home)), reason: hasHreflangPair(text(home)) ? '/ has an hreflang pair' : '/ lacks an hreflang pair' }
            ])
        })
    )
    // 8
    out.push(
        await afterOnly(8, 'Organization structured data', async () => {
            const id = `${DEFAULT_TARGET}/#organization`
            const home = await http(`${base}/`)
            const ok = hasOrganizationId(text(home), id)
            return result(8, 'Organization structured data', ok, ok ? `home holds ${id}` : `home lacks ${id}`)
        })
    )
    // 9
    out.push(
        await afterOnly(9, 'Redirect and 404 behaviour', async () => {
            const team = await http(`${base}/team/`)
            const loc = team.headers['location'] ?? ''
            const teamOk = team.status === 301 && /^(https?:\/\/[^/]+)?\/about\/?$/.test(loc)
            const el = await http(`${base}/elements/`)
            const unk = await http(`${base}/this-path-does-not-exist-${Date.now()}/`)
            return group(9, 'Redirect and 404 behaviour', [
                { ok: teamOk, reason: `/team/ ${team.status} to "${loc}"` },
                { ok: el.status === 404, reason: `/elements/ status ${el.status}` },
                { ok: unk.status === 404, reason: `unknown path status ${unk.status}` }
            ])
        })
    )
    // 10
    out.push(
        await afterOnly(10, 'Files for agents and security', async () => {
            const parts: { ok: boolean; reason: string }[] = []
            for (const p of ['/.well-known/security.txt', '/robots.txt', '/sitemap.xml', '/llms.txt', '/.well-known/api-catalog']) {
                const r = await http(`${base}${p}`, { follow: true })
                let ok = r.status === 200
                let reason = `${p} status ${r.status}`
                if (ok && p === '/robots.txt' && !hasContentSignal(text(r))) {
                    ok = false
                    reason += ' without Content-Signal'
                }
                parts.push({ ok, reason })
            }
            return group(10, 'Files for agents and security', parts)
        })
    )
    // 11
    out.push(
        await afterOnly(11, 'Served by Cloudflare, not Netlify', async () => {
            if (isLocalHost(host)) return skip(11, 'Served by Cloudflare, not Netlify', LOCAL_HOST_REASON)
            const r = await http(`${base}/`, { method: 'HEAD' })
            const c = fromCloudflareNotNetlify(r.headers)
            return result(11, 'Served by Cloudflare, not Netlify', c.ok, c.reason)
        })
    )
    return out
}

async function saveSnapshot(args: Args): Promise<void> {
    const domain = new URL(args.target).hostname
    const old = loadSnapshot()
    const selectors = old?.dkimSelectors ?? []
    const snap: DnsSnapshot = {
        domain,
        savedAt: new Date().toISOString().slice(0, 10),
        dkimSelectors: selectors,
        records: await readDnsRecords(domain, selectors)
    }
    writeFileSync(SNAPSHOT_PATH, JSON.stringify(snap, null, 2) + '\n')
    console.log(`Snapshot written to ${SNAPSHOT_PATH}`)
    console.log(JSON.stringify(snap.records, null, 2))
}

async function main(): Promise<void> {
    let args: Args
    try {
        args = parseArgs(process.argv.slice(2))
    } catch (e) {
        console.error(String((e as Error).message))
        process.exit(2)
    }
    if (args.saveDnsSnapshot) {
        await saveSnapshot(args)
        return
    }
    const results = await runChecks(args)
    console.log(buildReport(results, args))
    process.exit(exitCode(results))
}

if (import.meta.main) await main()
