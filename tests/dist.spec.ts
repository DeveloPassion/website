// Tests of the built site (`dist/`): run them after `bun run build`, with
// `bun run test:dist`. `bun run test` leaves them out, as the build comes after it.

import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inlineScripts, scriptHash } from '../src/integrations/security-headers.ts'
import { headScript } from '../src/lib/theme.ts'

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))

if (!existsSync(join(DIST, 'index.html'))) {
    throw new Error('No built site in dist/: run `bun run build` first')
}

/** The built HTML files, as site paths (`/about/index.html`). */
const HTML_FILES = readdirSync(DIST, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.html'))
    .map((file) => `/${file.split(sep).join('/')}`)
    .sort()

const read = (path: string): string => readFileSync(join(DIST, path), 'utf8')

describe('content security policy', () => {
    const headers = read('/_headers')
    const policy = /^\s*Content-Security-Policy:\s*(.+)$/mu.exec(headers)?.[1] ?? ''
    const directive = (name: string): string[] =>
        policy
            .split(';')
            .map((part) => part.trim().split(/\s+/u))
            .find(([key]) => key === name)
            ?.slice(1) ?? []

    // The text of the head script comes from `headScript` (`src/lib/theme.ts`);
    // the functions in it are written out by the runtime of the build, so the
    // test reads the built text instead of comparing it with this runtime's.
    const headScripts = new Set(HTML_FILES.flatMap((file) => inlineScripts(read(file))))
    const [builtHeadScript = ''] = headScripts

    test('every page holds one inline script: the head script', () => {
        for (const file of HTML_FILES) {
            expect(inlineScripts(read(file)), file).toHaveLength(1)
        }
        expect(headScripts.size).toBe(1)
        expect(builtHeadScript).toContain('prefers-color-scheme: light')
        expect(headScript).toContain('prefers-color-scheme: light')
    })

    test('the hash of the head script in _headers matches the built script', () => {
        const hashes = directive('script-src').filter((source) => source.startsWith("'sha256-"))
        expect(hashes).toEqual([scriptHash(builtHeadScript)])
    })

    test('_headers has no mark left and sets the security headers', () => {
        expect(headers.split('\n').filter((line) => !line.trimStart().startsWith('#')).join('\n')).not.toMatch(/\{[\w-]+\}/u)
        for (const name of [
            'X-Content-Type-Options: nosniff',
            'Referrer-Policy:',
            'Permissions-Policy:',
            'Strict-Transport-Security:',
            'X-Frame-Options: DENY'
        ]) {
            expect(headers).toContain(name)
        }
        expect(directive('frame-ancestors')).toEqual(["'none'"])
        expect(directive('style-src')).toEqual(["'self'"])
        expect(directive('form-action')).toContain('https://www.dsebastien.net')
    })

    test('no inline style, no style attribute and no event handler attribute', () => {
        for (const file of HTML_FILES) {
            const html = read(file)
            expect(html, file).not.toMatch(/<style\b/iu)
            expect(html, file).not.toMatch(/\sstyle\s*=/iu)
            expect(html, file).not.toMatch(/<[a-z][^>]*\son[a-z]+\s*=/iu)
        }
    })
})
