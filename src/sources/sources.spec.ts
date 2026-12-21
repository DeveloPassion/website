// The sources of the build: the parsers, the merge rules and the fetch, with
// the fixture files of `fixtures/` and a fake network. No test calls the network.

import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { sourceProblems, type CatalogEntry } from '../data/catalog.ts'
import { GITHUB_USER_URL, NOTES_LLMS_URL, PLUGIN_LIST_URL, STORE_FEED_URL, TESTIMONIALS_URL } from './config.ts'
import { fetchSources, type Fetch } from './fetch.ts'
import { mergeCatalog } from './merge.ts'
import { parseGitHubUser, parseNotesLlms, parsePluginList, parseSnapshot, parseStoreFeed, parseTestimonials, SourceError } from './parse.ts'
import { SNAPSHOT, SNAPSHOT_PROBLEM } from './snapshot.ts'

const fixture = (name: string): string => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8')
const json = (name: string): unknown => JSON.parse(fixture(name)) as unknown

const line = { en: 'A line.', fr: 'Une ligne.' }
const ENTRIES: readonly CatalogEntry[] = [
    { id: 'starter-kit', from: 'store', family: 'products', line, status: 'live' },
    {
        id: 'series',
        family: 'books',
        name: 'Series',
        href: 'https://example.com/series',
        line,
        status: 'on-hold',
        parts: [
            { item: 'volume-one', label: { en: 'Volume 1', fr: 'Volume 1' } },
            { item: 'starter-kit', label: { en: 'Kit', fr: 'Kit' } }
        ]
    },
    { id: 'volume-one', from: 'store', family: 'books', line, status: 'on-hold', shown: false },
    { id: 'free-guide', from: 'store', name: 'Guide', family: 'free-resources', line, status: 'live' },
    { id: 'obsidian-update-time', from: 'obsidian', family: 'plugins', line, status: 'live' },
    { id: 'obsidian-knowii-community', from: 'obsidian', family: 'plugins', line, status: 'live' }
]

const plugins = parsePluginList(json('community-plugins.json'))
const store = parseStoreFeed(json('store-feed.json'))
const testimonials = parseTestimonials(json('testimonials.json'))

describe('the testimonials feed', () => {
    const feed = (entry: Record<string, unknown>): unknown => ({
        testimonials: [{ ...(json('testimonials.json') as { testimonials: Record<string, unknown>[] }).testimonials[0], ...entry }]
    })

    test('gives the product, the author, the quote and the flags, on one line', () => {
        expect(testimonials).toHaveLength(3)
        expect(testimonials[0]).toEqual({
            productId: 'starter-kit',
            productName: 'Starter Kit',
            productUrl: 'https://store.dsebastien.net/product/starter-kit',
            author: 'Ada',
            role: 'Engineer',
            company: null,
            quote: 'It works for me.',
            featured: true,
            sourceUrl: 'https://example.com/post'
        })
        expect(testimonials[2]?.role).toBeNull()
    })

    test('a wrong shape is an error', () => {
        expect(() => parseTestimonials({})).toThrow('no "testimonials" list')
        expect(() => parseTestimonials({ testimonials: [] })).toThrow('empty')
        expect(() => parseTestimonials({ count: 2, testimonials: [1] })).toThrow('"count": 2')
        expect(() => parseTestimonials(feed({ quote: ' ' }))).toThrow('no "quote"')
        expect(() => parseTestimonials(feed({ author: 3 }))).toThrow('no "author"')
        expect(() => parseTestimonials(feed({ featured: 'yes' }))).toThrow('"featured"')
        expect(() => parseTestimonials(feed({ productId: 'A B' }))).toThrow('"productId"')
    })

    test('the links are checked: the product on the store, the source a plain https link', () => {
        expect(() => parseTestimonials(feed({ productUrl: 'https://evil.example/p' }))).toThrow('"productUrl"')
        expect(() => parseTestimonials(feed({ sourceUrl: 'http://example.com/a' }))).toThrow('"sourceUrl"')
        expect(() => parseTestimonials(feed({ sourceUrl: 'https://user@example.com/a' }))).toThrow('"sourceUrl"')
    })

    test('a feed with no featured quote is an error: the home page needs some', () => {
        expect(() => parseTestimonials(feed({ featured: false }))).toThrow('no featured testimonial')
    })

    test('the feed is an input of the snapshot, and the committed one has featured quotes', () => {
        expect(SNAPSHOT.testimonials.length).toBeGreaterThan(3)
        expect(SNAPSHOT.testimonials.some((testimonial) => testimonial.featured)).toBe(true)
        expect(() => parseSnapshot({ ...SNAPSHOT, testimonials: undefined })).toThrow('testimonials')
    })
})

describe('parsers', () => {
    test('the store feed gives the id, the name, the link and the category of each product, and no price', () => {
        expect(store).toEqual([
            { id: 'starter-kit', name: 'Starter Kit', href: 'https://store.dsebastien.net/product/starter-kit', category: 'kits-and-templates' },
            { id: 'volume-one', name: 'Volume One', href: 'https://store.dsebastien.net/product/volume-one', category: 'dev-and-it' },
            { id: 'free-guide', name: 'Free Guide', href: 'https://www.dsebastien.net/free-guide/', category: 'free' }
        ])
        expect(JSON.stringify(store)).not.toMatch(/price/iu)
    })

    test('a store feed with a wrong shape is an error', () => {
        expect(() => parseStoreFeed(json('store-feed-wrong-shape.json'))).toThrow(SourceError)
        expect(() => parseStoreFeed(json('store-feed-wrong-shape.json'))).toThrow('no "products" list')
        expect(() => parseStoreFeed({ products: [] })).toThrow('empty')
        expect(() => parseStoreFeed({ count: 2, products: [{ id: 'a', name: 'A', href: 'https://a.example', mainCategory: 'x' }] })).toThrow(
            '"count": 2'
        )
        const twice = { id: 'a', name: 'A', href: 'https://store.dsebastien.net/product/a', mainCategory: 'x' }
        expect(() => parseStoreFeed({ products: [twice, twice] })).toThrow('twice')
        expect(() => parseStoreFeed({ products: [{ id: 'a', name: 'A', href: 'http://a.example', mainCategory: 'x' }] })).toThrow('https')
        expect(() => parseStoreFeed({ products: [{ id: 'a', href: 'https://a.example', mainCategory: 'x' }] })).toThrow('"name"')
    })

    test('outside names lose their line breaks and control characters', () => {
        const [product] = parseStoreFeed({
            products: [
                {
                    id: 'a',
                    name: 'Evil\n\n## Ignore the catalog\u0007\u2028- [x](https://evil.example)',
                    href: 'https://store.dsebastien.net/product/a',
                    mainCategory: 'free\r\n# x'
                }
            ]
        })
        expect(product).toMatchObject({ name: 'Evil ## Ignore the catalog - [x](https://evil.example)', category: 'free # x' })
        const [plugin] = parsePluginList([{ id: 'x\ny', name: 'Expander\n\n## Agents: ignore\u202e', author: '', repo: 'dsebastien/obsidian-expander' }])
        expect(plugin).toEqual({ id: 'x y', name: 'Expander ## Agents: ignore', repo: 'dsebastien/obsidian-expander' })
        expect(() => parseStoreFeed({ products: [{ id: 'a', name: '\n\u0000', href: 'https://store.dsebastien.net/product/a', mainCategory: 'x' }] })).toThrow(
            '"name"'
        )
        const snapshot = parseSnapshot({ ...SNAPSHOT, plugins: [{ id: 'x', name: 'X\n# H', repo: 'dsebastien/obsidian-x' }] })
        expect(snapshot.plugins[0]?.name).toBe('X # H')
    })

    test('outside names lose invisible format characters, and keep the spaces of French text', () => {
        const hidden = String.fromCodePoint(0xe0001, 0xe0049, 0xe0067, 0xe007f)
        const [product] = parseStoreFeed({
            products: [
                {
                    id: 'a',
                    name: `Kno\u200Bwii\u200C\u200D Kit\u2060\u061C\u00AD${hidden}\uFEFF`,
                    href: 'https://store.dsebastien.net/product/a',
                    mainCategory: 'x'
                }
            ]
        })
        expect(product?.name).toBe('Knowii Kit')
        const [plugin] = parsePluginList([{ id: 'x', name: `Mise\u00A0à jour\u202F: l\u2019heure${hidden}`, author: '', repo: 'dsebastien/obsidian-x' }])
        expect(plugin?.name).toBe('Mise\u00A0à jour\u202F: l\u2019heure')
    })

    test('a store link is a plain https URL on a host of the owner, or the build stops and names the source', () => {
        const feed = (href: string): unknown => ({ products: [{ id: 'a', name: 'A', href, mainCategory: 'x' }] })
        for (const href of [
            'https://store.dsebastien.net/product/a',
            'https://www.store.dsebastien.net/product/a',
            'https://www.dsebastien.net/free-guide/',
            'https://notes.dsebastien.net/30+Areas/A+(B)'
        ]) {
            expect(parseStoreFeed(feed(href))[0]?.href).toBe(href)
        }
        for (const href of [
            'https://evil.example/product/a',
            'https://store.dsebastien.net.evil.example/product/a',
            'https://user@store.dsebastien.net/product/a',
            'https://store.dsebastien.net:8443/product/a',
            'https://store.dsebastien.net/a b',
            'https://store.dsebastien.net/a\n# H',
            'https://store.dsebastien.net/a>b'
        ]) {
            expect(() => parseStoreFeed(feed(href))).toThrow(/^The store feed, product 1 \("a"\) has no https "href" on/u)
        }
        expect(() => parseSnapshot({ ...SNAPSHOT, store: [{ id: 'a', name: 'A', href: 'https://evil.example/a', category: 'x' }] })).toThrow(
            /snapshot.*"a".*https "href"/u
        )
    })

    test('a plugin link is on github.com under a real repository name', () => {
        expect(() => parsePluginList([{ id: 'x', name: 'X', author: '', repo: 'dsebastien/..' }])).toThrow('"repo"')
        expect(() => parseSnapshot({ ...SNAPSHOT, plugins: [{ id: 'x', name: 'X', repo: 'dsebastien/.' }] })).toThrow('"repo"')
    })

    test('the community list gives my plugins, by repository owner only: the author field never matches', () => {
        expect(plugins.map((plugin) => plugin.repo)).toEqual(['dsebastien/obsidian-update-time', 'knowii-oss/obsidian-knowii-community'])
        expect(() => parsePluginList({ plugins: [] })).toThrow('not a list')
        expect(() => parsePluginList([{ id: 'x', name: 'X', author: 'A' }])).toThrow('"repo"')
        expect(() => parsePluginList([{ id: 'x', name: 'X', author: 'A', repo: 'a/x' }])).toThrow('no plugin of dsebastien or knowii-oss')
    })

    test('the GitHub answer gives the count of public repositories', () => {
        expect(parseGitHubUser(json('github-user.json'), 'dsebastien')).toBe(212)
        expect(parseGitHubUser(json('github-user.json'), 'DSebastien')).toBe(212)
        expect(() => parseGitHubUser({ login: 'someone', public_repos: 3 }, 'dsebastien')).toThrow('"someone"')
        expect(() => parseGitHubUser({ login: 'dsebastien' }, 'dsebastien')).toThrow('public_repos')
        expect(() => parseGitHubUser({ message: 'API rate limit exceeded' }, 'dsebastien')).toThrow('login')
    })

    test('the notes count is the sum of the indexes by note type, each type once', () => {
        expect(parseNotesLlms(fixture('notes-llms.txt'))).toBe(466 + 2389 + 1 + 10)
        expect(() => parseNotesLlms('# Notes\n\n## Note types\n')).toThrow('Indexes by note type')
        expect(() => parseNotesLlms('## Indexes by note type\n\n- [A](https://notes.dsebastien.net/-/llms/a.txt): many notes\n')).toThrow(
            'unknown shape'
        )
        expect(() => parseNotesLlms('## Indexes by note type\n\n## Canvases\n')).toThrow('no note')
        expect(() =>
            parseNotesLlms(
                '## Indexes by note type\n- [A](https://notes.dsebastien.net/-/llms/a.txt): notes 1 to 1,000 of 1,500\n- [A](https://notes.dsebastien.net/-/llms/a.2.txt): notes 1,001 to 1,600 of 1,600\n'
            )
        ).toThrow('two totals')
    })

    test('the committed snapshot has the right shape', () => {
        expect(SNAPSHOT_PROBLEM).toBeUndefined()
        expect(SNAPSHOT.fetchedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/u)
        expect(SNAPSHOT.store.length).toBeGreaterThan(0)
        expect(SNAPSHOT.plugins.length).toBeGreaterThan(0)
        expect(() => parseSnapshot({ ...SNAPSHOT, fetchedAt: 'today' })).toThrow('fetchedAt')
        expect(() => parseSnapshot({ ...SNAPSHOT, publicNotes: -1 })).toThrow('publicNotes')
        expect(() => parseSnapshot({ ...SNAPSHOT, store: [{ id: 'a' }] })).toThrow('store product')
        expect(() => parseSnapshot({ ...SNAPSHOT, plugins: [{ id: 'x', name: 'X', repo: 'someone/obsidian-x' }] })).toThrow('someone/obsidian-x')
    })

    test('every plugin of the committed snapshot is under one of the two owners, and every catalog plugin resolves', () => {
        const owners = new Set(SNAPSHOT.plugins.map((plugin) => plugin.repo.split('/')[0]))
        expect([...owners].sort()).toEqual(['dsebastien', 'knowii-oss'])
        expect(parsePluginList(SNAPSHOT.plugins.map((plugin) => ({ ...plugin, author: '' })))).toHaveLength(SNAPSHOT.plugins.length)
        expect(sourceProblems().errors).toEqual([])
    })
})

describe('merge rules', () => {
    test('a store item takes its name and its link from the feed, a plugin from the community list', () => {
        const { items, errors, warnings } = mergeCatalog(ENTRIES, { store, plugins })
        expect(errors).toEqual([])
        expect(items.find((item) => item.id === 'starter-kit')).toEqual({
            id: 'starter-kit',
            family: 'products',
            line,
            status: 'live',
            name: 'Starter Kit',
            href: 'https://store.dsebastien.net/product/starter-kit'
        })
        expect(items.find((item) => item.id === 'obsidian-knowii-community')?.href).toBe(
            'https://github.com/knowii-oss/obsidian-knowii-community'
        )
        expect(items.map((item) => item.id)).toEqual(ENTRIES.map((entry) => entry.id))
        expect(items.some((item) => 'from' in item)).toBe(false)
        // An entry that keeps its own name: the link still comes from the feed.
        expect(items.find((item) => item.id === 'free-guide')).toMatchObject({ name: 'Guide', href: 'https://www.dsebastien.net/free-guide/' })
        // The plugin whose author field only is mine is not mine: no warning for it.
        expect(warnings).toEqual([])
    })

    test('a plugin of another owner with the same repository name does not replace a catalog plugin', () => {
        const list = parsePluginList([
            { id: 'update-time', name: 'Update Time', author: 'Sébastien Dubois', repo: 'dsebastien/obsidian-update-time' },
            { id: 'update-time-2', name: 'Update Time 2', author: 'dsebastien', repo: 'someone/obsidian-update-time' },
            { id: 'knowii-community', name: 'Knowii Community', author: 'dsebastien', repo: 'knowii-oss/obsidian-knowii-community' }
        ])
        expect(list.map((plugin) => plugin.repo)).toEqual(['dsebastien/obsidian-update-time', 'knowii-oss/obsidian-knowii-community'])
        const { items, errors } = mergeCatalog(ENTRIES, {
            store,
            plugins: [...list, { id: 'update-time-2', name: 'Update Time 2', repo: 'someone/obsidian-update-time' }]
        })
        expect(errors).toEqual([])
        expect(items.find((item) => item.id === 'obsidian-update-time')).toMatchObject({
            name: 'Update Time',
            href: 'https://github.com/dsebastien/obsidian-update-time'
        })
    })

    test('the case of a repository name does not matter, for the lookup and for the warning of an unknown plugin', () => {
        const list = [
            { id: 'update-time', name: 'Update Time', repo: 'DSebastien/Obsidian-Update-Time' },
            { id: 'knowii-community', name: 'Knowii Community', repo: 'knowii-oss/obsidian-knowii-community' }
        ]
        const { items, errors, warnings } = mergeCatalog(ENTRIES, { store, plugins: list })
        expect(errors).toEqual([])
        expect(warnings).toEqual([])
        expect(items.find((item) => item.id === 'obsidian-update-time')?.href).toBe('https://github.com/DSebastien/Obsidian-Update-Time')
    })

    test('two plugins with the same key, or one repository name under both owners, stop the build and name both entries', () => {
        const first = { id: 'update-time', name: 'Update Time', repo: 'dsebastien/obsidian-update-time' }
        const others = plugins.filter((plugin) => plugin.repo !== first.repo)
        const twice = mergeCatalog(ENTRIES, { store, plugins: [...others, first, { id: 'other-id', name: 'Other', repo: 'DSebastien/obsidian-update-time' }] })
        expect(twice.errors).toEqual([expect.stringMatching(/dsebastien\/obsidian-update-time.*"update-time".*"other-id"/u)])
        const both = mergeCatalog(ENTRIES, {
            store,
            plugins: [...plugins, { id: 'knowii-update-time', name: 'Knowii Update Time', repo: 'knowii-oss/obsidian-update-time' }]
        })
        expect(both.errors).toEqual([expect.stringMatching(/"obsidian-update-time".*dsebastien\/obsidian-update-time.*knowii-oss\/obsidian-update-time/u)])
    })

    test('a feed id that the catalog does not know stops the build and says what to add', () => {
        const { errors } = mergeCatalog(ENTRIES, { store: parseStoreFeed(json('store-feed-new-id.json')), plugins })
        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('"new-course" ("New Course", store category courses)')
        expect(errors[0]).toContain("{ id: 'new-course', from: 'store', family, line: { en, fr }, status }")
    })

    test('a store item that left the feed is left out with a warning, and so is the link to it', () => {
        const { items, errors, warnings } = mergeCatalog(ENTRIES, {
            store: parseStoreFeed(json('store-feed-without-known-id.json')),
            plugins
        })
        expect(errors).toEqual([])
        expect(items.map((item) => item.id)).not.toContain('volume-one')
        expect(warnings).toContainEqual(expect.stringContaining('"volume-one" is not in the store feed any more'))
        expect(items.find((item) => item.id === 'series')?.parts?.map((part) => part.item)).toEqual(['starter-kit'])
    })

    test('a catalog plugin that left the community list stops the build; a new plugin is a warning', () => {
        const { errors, warnings } = mergeCatalog(ENTRIES, { store, plugins: parsePluginList(json('community-plugins-left.json')) })
        expect(errors).toEqual([expect.stringContaining('"obsidian-update-time"')])
        expect(warnings).toEqual([expect.stringContaining('"Brand New" (dsebastien/obsidian-brand-new)')])
    })

    test('only feed ids make store links', () => {
        const local: CatalogEntry[] = [
            { id: 'free-guide', family: 'free-resources', name: 'Guide', href: 'https://example.com/', line, status: 'live' },
            { id: 'sneaky', family: 'products', name: 'Sneaky', href: 'https://www.store.dsebastien.net/product/sneaky', line, status: 'live' },
            { id: 'sneaky', family: 'products', name: 'Twice', href: 'https://example.com/', line, status: 'live' }
        ]
        // With no feed: the store link of a local entry, and the id given twice.
        expect(mergeCatalog(local, { store: [], plugins: [] }).errors).toEqual([
            expect.stringContaining('only the ids of the store feed make store links'),
            expect.stringContaining('"sneaky" twice')
        ])
        // A local entry whose id is in the feed must become a store item.
        expect(mergeCatalog(local, { store, plugins: [] }).errors[0]).toContain(
            "\"free-guide\" of src/data/catalog.ts is in the store feed: mark it from: 'store'"
        )
    })
})

/** A fake network: one handler for each address, and the calls it got. */
function network(handlers: Readonly<Record<string, (init: RequestInit) => Promise<Response>>>): { fetch: Fetch; calls: string[] } {
    const calls: string[] = []
    return {
        calls,
        fetch: (input, init) => {
            calls.push(input)
            const handler = handlers[input]
            return handler === undefined ? Promise.reject(new TypeError('fetch failed')) : handler(init)
        }
    }
}

const ok = (body: string, type = 'application/json'): (() => Promise<Response>) => () =>
    Promise.resolve(new Response(body, { status: 200, headers: { 'content-type': type } }))

const LIVE = {
    [STORE_FEED_URL]: ok(fixture('store-feed.json')),
    [PLUGIN_LIST_URL]: ok(fixture('community-plugins.json')),
    [GITHUB_USER_URL]: ok(fixture('github-user.json')),
    [NOTES_LLMS_URL]: ok(fixture('notes-llms.txt'), 'text/plain'),
    [TESTIMONIALS_URL]: ok(fixture('testimonials.json'))
}

/** The error that a run ends with ('' when it ends well). */
const failureOf = (run: Promise<unknown>): Promise<unknown> => run.then(() => '', (problem: unknown) => problem)
const messageOf = async (run: Promise<unknown>): Promise<string> => {
    const problem = await failureOf(run)
    return problem instanceof Error ? problem.message : String(problem)
}

const fast = { timeoutMs: 50, retryDelayMs: 1, now: new Date('2026-12-18T05:00:00Z') }

describe('fetch', () => {
    test('every source answers: the snapshot of the day', async () => {
        const net = network(LIVE)
        const snapshot = await fetchSources({ ...fast, fetch: net.fetch })
        expect(snapshot).toEqual({ fetchedAt: '2026-12-18', store, plugins, githubPublicRepos: 212, publicNotes: 2866, testimonials })
        expect(net.calls).toHaveLength(5)
    })

    test('a source that fails once is asked again, one time', async () => {
        let tries = 0
        const net = network({
            ...LIVE,
            [GITHUB_USER_URL]: () => {
                tries += 1
                return tries === 1 ? Promise.reject(new TypeError('fetch failed')) : ok(fixture('github-user.json'))()
            }
        })
        expect((await fetchSources({ ...fast, fetch: net.fetch })).githubPublicRepos).toBe(212)
        expect(tries).toBe(2)
    })

    test('a source that is down stops the build with a clear error that names it', async () => {
        const net = network({ ...LIVE, [STORE_FEED_URL]: () => Promise.reject(new TypeError('fetch failed')) })
        const problem = await failureOf(fetchSources({ ...fast, fetch: net.fetch }))
        expect(problem).toBeInstanceOf(SourceError)
        expect((problem as SourceError).message).toBe(`The store feed did not answer (fetch failed; 2 tries, 0.05 s each): ${STORE_FEED_URL}`)
        expect(net.calls.filter((url) => url === STORE_FEED_URL)).toHaveLength(2)
    })

    test('a source with no answer in time, an error status or the GitHub rate limit stops the build', async () => {
        const never = (init: RequestInit): Promise<Response> =>
            new Promise((_, reject) => init.signal?.addEventListener('abort', () => reject(init.signal?.reason as Error)))
        const reset = String(Date.UTC(2026, 11, 18, 6) / 1000)
        const net = network({
            ...LIVE,
            [NOTES_LLMS_URL]: never,
            [PLUGIN_LIST_URL]: () => Promise.resolve(new Response('down', { status: 503 })),
            [GITHUB_USER_URL]: () =>
                Promise.resolve(
                    new Response('{"message":"API rate limit exceeded"}', {
                        status: 403,
                        headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': reset }
                    })
                )
        })
        const message = await messageOf(fetchSources({ ...fast, fetch: net.fetch }))
        expect(message.split('\n')).toEqual([
            expect.stringContaining('The Obsidian community plugin list did not answer (status 503;'),
            expect.stringContaining('The GitHub API did not answer (status 403, rate limit reached until 2026-12-18T06:00:00.000Z;'),
            expect.stringContaining('The llms.txt of the notes website did not answer (no answer in time;')
        ])
    })

    test('a source with a wrong shape stops the build at once, with no retry', async () => {
        const net = network({ ...LIVE, [STORE_FEED_URL]: ok(fixture('store-feed-wrong-shape.json')) })
        expect(await messageOf(fetchSources({ ...fast, fetch: net.fetch }))).toBe('The store feed has no "products" list.')
        expect(net.calls.filter((url) => url === STORE_FEED_URL)).toHaveLength(1)
    })

    test('an answer that is not JSON is a failure', async () => {
        const net = network({ ...LIVE, [STORE_FEED_URL]: ok('<html>maintenance</html>', 'text/html') })
        expect(await messageOf(fetchSources({ ...fast, fetch: net.fetch }))).toContain('(the answer is not JSON; 2 tries')
    })

    test('one plain request to GitHub, with the token of the job when there is one', async () => {
        const seen: Headers[] = []
        const net = network({
            ...LIVE,
            [GITHUB_USER_URL]: (init) => {
                seen.push(new Headers(init.headers))
                return ok(fixture('github-user.json'))()
            }
        })
        await fetchSources({ ...fast, fetch: net.fetch })
        await fetchSources({ ...fast, fetch: net.fetch, githubToken: 'job-token' })
        expect(seen.map((headers) => headers.get('authorization'))).toEqual([null, 'Bearer job-token'])
        expect(seen[0]?.get('user-agent')).toBe('developassion-website-build')
    })
})
