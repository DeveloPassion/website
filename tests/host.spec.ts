// One host: the canonical origin of the site, the `Canonical` line of
// security.txt and the default target of the switch check name the same
// origin, the apex host.

import { describe, expect, test } from 'bun:test'
import { readFile } from 'node:fs/promises'
import { SITE_ORIGIN } from '../src/site.ts'
import { DEFAULT_TARGET } from '../tools/check-switch.ts'

describe('one host', () => {
    test('the canonical origin is the apex host over HTTPS', () => {
        const url = new URL(SITE_ORIGIN)
        expect(url.origin).toBe(SITE_ORIGIN)
        expect(url.protocol).toBe('https:')
        expect(url.hostname.startsWith('www.')).toBe(false)
    })

    test('the switch check targets the canonical origin by default', () => {
        expect(DEFAULT_TARGET).toBe(SITE_ORIGIN)
    })

    test('security.txt names the canonical origin', async () => {
        const text = await readFile(new URL('../public/.well-known/security.txt', import.meta.url), 'utf8')
        const canonical = /^Canonical: (.+)$/mu.exec(text)?.[1]?.trim() ?? ''
        expect(new URL(canonical).origin).toBe(SITE_ORIGIN)
        expect(canonical).toBe(`${SITE_ORIGIN}/.well-known/security.txt`)
    })
})
