// The fixed files keep their bytes: the terms PDF files are linked from
// invoices, and the funding manifest is read by funding.json clients.
// security.txt keeps its format.

import { describe, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

const PUBLIC = new URL('../public/', import.meta.url)

async function sha256(path: string): Promise<string> {
    return createHash('sha256')
        .update(await readFile(new URL(path, PUBLIC)))
        .digest('hex')
}

describe('fixed files', () => {
    // The hashes of the files of the old site (static/, before the move). The
    // funding manifest keeps its CRLF line end (.gitattributes).
    test.each([
        ['ConditionsGeneralesDeveloPassionV2.pdf', 'f837462af4f164de7edf08da8e90d8c3ca2f3d8755850b7c08bb7dbb304e62ea'],
        ['ConditionsGeneralesDeveloPassionV1.pdf', '078b41f5bf20841479469d731878408c4814c664aaf30724d66a14b8e1fd2b8a'],
        ['.well-known/funding-manifest-urls', 'ea74f9e4cd760bd5ebd0d74b2d2fcbe222ee0910cd28772df14162688018b07b']
    ])('%s is byte for byte the file of the old site', async (file, hash) => {
        expect(await sha256(file)).toBe(hash)
    })

    // The format only: the date checks run on the built file (tests/dist.spec.ts),
    // so that the calendar alone never turns this test red.
    test('security.txt has the fields of RFC 9116 in their format', async () => {
        const text = await readFile(new URL('.well-known/security.txt', PUBLIC), 'utf8')
        expect(text).toContain('Contact: mailto:security@developassion.be')
        expect(text).toMatch(/^Preferred-Languages: [a-z]{2}(?:, [a-z]{2})*$/mu)
        expect(text).toMatch(/^Canonical: https:\/\/\S+\/\.well-known\/security\.txt$/mu)
        const expires = /^Expires: (.+)$/mu.exec(text)?.[1] ?? ''
        expect(expires).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/u)
        expect(Number.isNaN(Date.parse(expires))).toBe(false)
        expect(text.match(/^Expires:/gmu)).toHaveLength(1)
    })
})
