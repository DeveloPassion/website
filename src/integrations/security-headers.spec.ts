import { describe, expect, test } from 'bun:test'
import { analyticsOrigin, fillHeaders, inlineScripts, scriptHash } from './security-headers.ts'

describe('security headers', () => {
    test('the inline scripts leave out files and JSON data blocks', () => {
        const html =
            '<script>a()</script><script type="module" src="/x.js"></script>' +
            '<script type="application/ld+json">{}</script><script type="module">b()</script>'
        expect(inlineScripts(html)).toEqual(['a()', 'b()'])
    })

    test('the hash is the base64 SHA-256 of the script', () => {
        // echo -n 'a()' | openssl dgst -sha256 -binary | base64
        expect(scriptHash('a()')).toBe("'sha256-qVpDBgj7bpq5hMAcGp3AOc79J3Y1Z4HvySTwKrWDoy4='")
    })

    test('the marks are filled, an empty analytics origin leaves no gap', () => {
        const template = "# {analytics} stays in a comment\n/*\n  CSP: script-src 'self' {head-script} {analytics}; connect-src 'self' {analytics}; x\n"
        expect(fillHeaders(template, { headScript: "'sha256-x'", analytics: '' })).toBe(
            "# {analytics} stays in a comment\n/*\n  CSP: script-src 'self' 'sha256-x'; connect-src 'self'; x\n"
        )
        expect(fillHeaders(template, { headScript: "'sha256-x'", analytics: 'https://a.example' })).toContain(
            "script-src 'self' 'sha256-x' https://a.example; connect-src 'self' https://a.example;"
        )
        expect(() => fillHeaders('/*\n  X: {other}\n', { headScript: '', analytics: '' })).toThrow()
    })

    test('the analytics origin is an https origin or nothing', () => {
        expect(analyticsOrigin(undefined)).toBe('')
        expect(analyticsOrigin('')).toBe('')
        expect(analyticsOrigin('https://a.example')).toBe('https://a.example')
        expect(analyticsOrigin('https://a.example/')).toBe('https://a.example')
        expect(() => analyticsOrigin('http://a.example')).toThrow()
        expect(() => analyticsOrigin('https://a.example/js/')).toThrow()
    })
})
