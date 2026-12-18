// The fixed files keep their bytes: the terms PDF files are linked from
// invoices, and the funding manifest is read by funding.json clients.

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
    // The hashes of the files of the old site (static/, before the move).
    test.each([
        ['ConditionsGeneralesDeveloPassionV2.pdf', 'f837462af4f164de7edf08da8e90d8c3ca2f3d8755850b7c08bb7dbb304e62ea'],
        ['ConditionsGeneralesDeveloPassionV1.pdf', '078b41f5bf20841479469d731878408c4814c664aaf30724d66a14b8e1fd2b8a']
    ])('%s is byte for byte the file of the old site', async (file, hash) => {
        expect(await sha256(file)).toBe(hash)
    })

    test('the funding manifest points to the funding file', async () => {
        const text = await readFile(new URL('.well-known/funding-manifest-urls', PUBLIC), 'utf8')
        expect(text.trim()).toBe('https://github.com/knowii-oss/knowii/blob/main/funding.json')
    })

    test('security.txt names the security address and expires in the future', async () => {
        const text = await readFile(new URL('.well-known/security.txt', PUBLIC), 'utf8')
        expect(text).toContain('Contact: mailto:security@developassion.be')
        const expires = /^Expires: (.+)$/mu.exec(text)?.[1] ?? ''
        expect(Date.parse(expires)).toBeGreaterThan(Date.now())
    })
})
