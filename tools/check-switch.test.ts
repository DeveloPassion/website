import { jsonForHtml, structuredData } from '../src/agents/structured-data.ts'
import { describe, expect, test } from 'bun:test'
import {
    buildRecords,
    buildReport,
    compareDns,
    compareHashes,
    DEFAULT_TARGET,
    exitCode,
    fromCloudflareNotNetlify,
    group,
    hasContentSignal,
    hasHreflangPair,
    hasHtmlLang,
    hasOrganizationId,
    normalizeMx,
    normalizeTxt,
    isLocalHost,
    parseArgs,
    pass,
    fail,
    skip,
    sha256Hex
} from './check-switch'

describe('parseArgs', () => {
    test('defaults', () => {
        expect(parseArgs([])).toEqual({ target: 'https://developassion.be', phase: 'before', json: false, saveDnsSnapshot: false })
    })
    test('all flags', () => {
        const a = parseArgs(['--target', 'https://example.com/', '--phase', 'after', '--json', '--save-dns-snapshot'])
        expect(a).toEqual({ target: 'https://example.com', phase: 'after', json: true, saveDnsSnapshot: true })
    })
    test('equals form', () => {
        expect(parseArgs(['--phase=after']).phase).toBe('after')
    })
    test('rejects bad input', () => {
        expect(() => parseArgs(['--phase', 'during'])).toThrow()
        expect(() => parseArgs(['--target', 'http://x.be'])).toThrow()
        // `bun run preview` serves the built site over http on the local machine.
        expect(parseArgs(['--target', 'http://localhost:8787/']).target).toBe('http://localhost:8787')
        expect(parseArgs(['--target', 'http://127.0.0.1:8787']).target).toBe('http://127.0.0.1:8787')
        expect(isLocalHost('developassion.be')).toBe(false)
        expect(() => parseArgs(['--nope'])).toThrow()
        expect(() => parseArgs(['--target'])).toThrow()
    })
})

describe('hashes', () => {
    test('sha256 of abc', () => {
        expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
    })
    test('compare', () => {
        expect(compareHashes('aa'.repeat(32), 'aa'.repeat(32)).ok).toBe(true)
        expect(compareHashes('aa'.repeat(32), 'bb'.repeat(32)).ok).toBe(false)
    })
})

describe('dns', () => {
    test('normalize', () => {
        expect(normalizeTxt('"v=spf1 " "include:x ~all"')).toBe('v=spf1 include:x ~all')
        expect(normalizeMx('5 MX2.mail.ovh.net.')).toBe('5 mx2.mail.ovh.net')
    })
    const records = buildRecords(
        [{ type: 15, data: '1 mx1.mail.ovh.net.' }, { type: 15, data: '5 mx2.mail.ovh.net.' }],
        [{ type: 16, data: '"google-site-verification=x"' }, { type: 16, data: '"v=spf1 include:mx.ovh.com ~all"' }],
        [{ type: 16, data: '"v=DMARC1; p=none"' }],
        { s1: [{ type: 16, data: '"k=rsa; p=AAA"' }] }
    )
    test('build keeps only SPF and DMARC', () => {
        expect(records.SPF).toEqual(['v=spf1 include:mx.ovh.com ~all'])
        expect(records.DMARC).toEqual(['v=DMARC1; p=none'])
        expect(records.DKIM['s1']).toEqual(['k=rsa; p=AAA'])
    })
    test('equal records give no diff, order ignored', () => {
        const shuffled = { ...records, MX: [...records.MX].reverse() }
        expect(compareDns(records, shuffled, ['s1'])).toEqual([])
    })
    test('changed MX and lost DKIM are reported', () => {
        const changed = { ...records, MX: ['1 other.example'], DKIM: { s1: [] } }
        const diffs = compareDns(records, changed, ['s1'])
        expect(diffs.map((d) => d.kind)).toEqual(['MX', 'DKIM s1'])
        expect(diffs[0]!.added).toEqual(['1 other.example'])
    })
})

describe('html checks', () => {
    test('hreflang pair', () => {
        const ok = '<link rel="alternate" hreflang="en" href="/"><link rel="alternate" hreflang="fr" href="/fr/">'
        expect(hasHreflangPair(ok)).toBe(true)
        expect(hasHreflangPair('<link rel="alternate" hreflang="en" href="/">')).toBe(false)
        expect(hasHreflangPair('<html></html>')).toBe(false)
    })
    test('lang', () => {
        expect(hasHtmlLang('<html lang="fr">', 'fr')).toBe(true)
        expect(hasHtmlLang('<html lang="en">', 'fr')).toBe(false)
    })
    test('organization id', () => {
        const id = 'https://developassion.be/#organization'
        const page = `<script type="application/ld+json">{"@graph":[{"@type":"Organization","@id":"${id}"}]}</script>`
        expect(hasOrganizationId(page, id)).toBe(true)
        expect(hasOrganizationId('<script type="application/ld+json">{"@id":"x"}</script>', id)).toBe(false)
        // The block that the pages of the site hold (`src/agents/structured-data.ts`).
        const built = `<script type="application/ld+json">${jsonForHtml(structuredData('home', 'en'))}</script>`
        expect(hasOrganizationId(built, `${DEFAULT_TARGET}/#organization`)).toBe(true)
    })
    test('content signal', () => {
        expect(hasContentSignal('User-agent: *\nContent-Signal: search=yes')).toBe(true)
        expect(hasContentSignal('User-agent: *')).toBe(false)
    })
})

describe('provider', () => {
    test('netlify behind cloudflare fails', () => {
        expect(fromCloudflareNotNetlify({ server: 'cloudflare', 'x-nf-request-id': 'abc' }).ok).toBe(false)
    })
    test('plain cloudflare passes', () => {
        expect(fromCloudflareNotNetlify({ Server: 'cloudflare' }).ok).toBe(true)
    })
})

describe('report', () => {
    const results = [pass(1, 'a', 'ok'), fail(2, 'b', 'bad'), skip(3, 'c', 'expected after the switch')]
    test('exit code', () => {
        expect(exitCode(results)).toBe(1)
        expect(exitCode([pass(1, 'a', 'ok'), skip(2, 'b', 'x')])).toBe(0)
    })
    test('text report', () => {
        const r = buildReport(results, { target: 'https://developassion.be', phase: 'before', json: false })
        expect(r).toContain('PASS   1. a: ok')
        expect(r).toContain('FAIL   2. b: bad')
        expect(r).toContain('1 PASS, 1 FAIL, 1 SKIP')
        expect(r).toContain('Send one test mail to sebastien@developassion.be and one from it')
    })
    test('json report', () => {
        const j = JSON.parse(buildReport(results, { target: 't', phase: 'after', json: true }))
        expect(j.summary).toEqual({ pass: 1, fail: 1, skip: 1 })
    })
    test('group', () => {
        expect(group(1, 'g', [{ ok: true, reason: 'x' }, { ok: false, reason: 'y' }]).status).toBe('FAIL')
        expect(group(1, 'g', [{ ok: true, reason: 'x' }]).status).toBe('PASS')
    })
})
