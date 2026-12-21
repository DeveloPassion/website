// The build step of the sources: a source that is down stops the build and
// keeps the snapshot; the snapshot mode works with no network and warns.
// A fake network only: no test calls the network.

import { afterEach, describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { SNAPSHOT } from '../src/sources/snapshot.ts'
import { parseSnapshot } from '../src/sources/parse.ts'
import type { Fetch } from '../src/sources/fetch.ts'
import { runSources, snapshotChanges, snapshotJson, SNAPSHOT_FILE, type Output } from './sources.ts'

const folders: string[] = []
afterEach(() => {
    for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true })
})

/** A copy of the committed snapshot in a temporary folder. */
function snapshotCopy(): string {
    const folder = mkdtempSync(join(tmpdir(), 'sources-'))
    folders.push(folder)
    const file = join(folder, 'snapshot.json')
    writeFileSync(file, readFileSync(SNAPSHOT_FILE, 'utf8'))
    return file
}

function capture(): Output & { lines: { log: string[]; warn: string[]; error: string[] } } {
    const lines = { log: [] as string[], warn: [] as string[], error: [] as string[] }
    return { lines, log: (line) => lines.log.push(line), warn: (line) => lines.warn.push(line), error: (line) => lines.error.push(line) }
}

const down: Fetch = () => Promise.reject(new TypeError('fetch failed'))
const fast = { timeoutMs: 50, retryDelayMs: 1 }

/** A network that answers with the committed snapshot as if it were the sources. */
const live: Fetch = (input) => {
    const answers: Record<string, string> = {
        'https://www.store.dsebastien.net/products-light.json': JSON.stringify({
            products: SNAPSHOT.store.map((product) => ({ ...product, mainCategory: product.category }))
        }),
        'https://raw.githubusercontent.com/obsidianmd/obsidian-releases/master/community-plugins.json': JSON.stringify(
            SNAPSHOT.plugins.map((plugin) => ({ ...plugin, author: 'Sébastien Dubois', description: '' }))
        ),
        'https://api.github.com/users/dsebastien': JSON.stringify({ login: 'dsebastien', public_repos: SNAPSHOT.githubPublicRepos + 1 }),
        'https://www.store.dsebastien.net/testimonials.json': JSON.stringify({ testimonials: SNAPSHOT.testimonials }),
        'https://notes.dsebastien.net/llms.txt': `## Indexes by note type\n\n- [Notes](https://notes.dsebastien.net/-/llms/types/notes.txt): ${String(SNAPSHOT.publicNotes)} notes\n`
    }
    const body = answers[input]
    return body === undefined ? Promise.reject(new TypeError('fetch failed')) : Promise.resolve(new Response(body))
}

describe('the build step of the sources', () => {
    test('a source that is down stops the build and keeps the last good snapshot', async () => {
        const file = snapshotCopy()
        const before = readFileSync(file, 'utf8')
        const out = capture()
        expect(await runSources({ args: [], env: {}, file, fetch: down, output: out, ...fast })).toBe(1)
        expect(readFileSync(file, 'utf8')).toBe(before)
        const message = out.lines.error.join('\n')
        expect(message).toContain('the build stops (the last good version of the site stays live)')
        expect(message).toContain('The store feed did not answer (fetch failed; 2 tries')
        expect(message).toContain('The GitHub API did not answer')
        expect(message).toContain('SITE_SOURCES=snapshot bun run build')
    })

    test('the snapshot mode uses the last snapshot with no network, with a warning', async () => {
        const file = snapshotCopy()
        for (const options of [{ args: ['--snapshot'], env: {} }, { args: [], env: { SITE_SOURCES: 'snapshot' } }]) {
            const out = capture()
            expect(await runSources({ ...options, file, fetch: down, output: out })).toBe(0)
            expect(out.lines.warn.at(-1)).toContain(`uses the snapshot of the sources of ${SNAPSHOT.fetchedAt}, not the live sources`)
            expect(out.lines.error).toEqual([])
        }
    })

    test('the snapshot mode stops when there is no usable snapshot', async () => {
        const file = snapshotCopy()
        writeFileSync(file, '{"store": "broken"}')
        const out = capture()
        expect(await runSources({ args: ['--snapshot'], env: {}, file, output: out })).toBe(1)
        expect(out.lines.error.join('\n')).toContain('is missing or has a wrong shape')
    })

    test('live sources write the snapshot of the day and print what changed', async () => {
        const file = snapshotCopy()
        const out = capture()
        const now = new Date('2027-01-04T03:00:00Z')
        expect(await runSources({ args: [], env: {}, file, fetch: live, now, output: out, ...fast })).toBe(0)
        const written = parseSnapshot(JSON.parse(readFileSync(file, 'utf8')) as unknown)
        expect(written.fetchedAt).toBe('2027-01-04')
        expect(written.githubPublicRepos).toBe(SNAPSHOT.githubPublicRepos + 1)
        expect(out.lines.log).toContain(
            `  changed: public repositories on GitHub: ${String(SNAPSHOT.githubPublicRepos)} -> ${String(SNAPSHOT.githubPublicRepos + 1)}`
        )
    })

    test('the snapshot file is the snapshot as written by the step', () => {
        expect(readFileSync(SNAPSHOT_FILE, 'utf8')).toBe(snapshotJson(SNAPSHOT))
        expect(snapshotChanges(SNAPSHOT, SNAPSHOT)).toEqual([])
    })
})
