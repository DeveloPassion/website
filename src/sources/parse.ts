// The parsers of the sources and of the snapshot. Each one checks the shape
// of what it reads and throws a `SourceError` that says what is wrong: a
// source with a wrong shape stops the build, as a source that does not answer.
// This module runs in the build, the tests and the Worker: no Node module.

import { NOTES_INDEX_HEADING, NOTES_ORIGIN, PLUGIN_OWNERS } from './config.ts'

/** A problem with a source: it did not answer, or its shape is wrong. */
export class SourceError extends Error {
    override readonly name = 'SourceError'
}

/** A product of the store feed, as the site keeps it: no price. */
export interface StoreProduct {
    readonly id: string
    readonly name: string
    readonly href: string
    /** The `mainCategory` of the feed: only to help place a new product in a family. */
    readonly category: string
}

/** One of my plugins in the Obsidian community list. */
export interface CommunityPlugin {
    /** The plugin id in Obsidian. */
    readonly id: string
    readonly name: string
    /** `owner/repository` on GitHub. */
    readonly repo: string
}

/** What the build read from the sources, on the day `fetchedAt` (`YYYY-MM-DD`, UTC). */
export interface Snapshot {
    readonly fetchedAt: string
    readonly store: readonly StoreProduct[]
    readonly plugins: readonly CommunityPlugin[]
    readonly githubPublicRepos: number
    readonly publicNotes: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown): value is string {
    return typeof value === 'string' && value.trim() !== ''
}

function count(value: unknown): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function httpsUrl(value: unknown): value is string {
    if (typeof value !== 'string') return false
    try {
        return new URL(value).protocol === 'https:'
    } catch {
        return false
    }
}

const ID = /^[a-z0-9][a-z0-9-]*$/u
const REPO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/u
const DATE = /^\d{4}-\d{2}-\d{2}$/u

/** The products of the store feed (`products-light.json`): id, name, link and category of each. */
export function parseStoreFeed(raw: unknown): StoreProduct[] {
    const where = 'The store feed'
    if (!isRecord(raw) || !Array.isArray(raw['products'])) {
        throw new SourceError(`${where} has no "products" list.`)
    }
    const products = raw['products'] as unknown[]
    if (products.length === 0) {
        throw new SourceError(`${where} has an empty "products" list.`)
    }
    if (raw['count'] !== undefined && raw['count'] !== products.length) {
        throw new SourceError(`${where} says "count": ${String(raw['count'])}, but lists ${String(products.length)} products.`)
    }
    const seen = new Set<string>()
    return products.map((product, index) => {
        const at = `${where}, product ${String(index + 1)}`
        if (!isRecord(product)) throw new SourceError(`${at} is not an object.`)
        const { id, name, href, mainCategory } = product
        if (typeof id !== 'string' || !ID.test(id)) throw new SourceError(`${at} has no valid "id".`)
        if (seen.has(id)) throw new SourceError(`${where} lists the id "${id}" twice.`)
        seen.add(id)
        if (!text(name)) throw new SourceError(`${at} ("${id}") has no "name".`)
        if (!httpsUrl(href)) throw new SourceError(`${at} ("${id}") has no https "href".`)
        if (!text(mainCategory)) throw new SourceError(`${at} ("${id}") has no "mainCategory".`)
        return { id, name: name.trim(), href, category: mainCategory }
    })
}

/**
 * Whether an entry of the community list is mine: the owner of its repository
 * is one of `owners`. The `author` field is free text that anyone can set in
 * a plugin manifest, so it never counts.
 */
export function isMine(repo: string, owners: readonly string[] = PLUGIN_OWNERS): boolean {
    const owner = repo.split('/')[0]?.toLowerCase() ?? ''
    return owners.some((name) => name.toLowerCase() === owner)
}

/** My plugins in the Obsidian community list (`community-plugins.json`). */
export function parsePluginList(raw: unknown, owners: readonly string[] = PLUGIN_OWNERS): CommunityPlugin[] {
    const where = 'The Obsidian community plugin list'
    if (!Array.isArray(raw) || raw.length === 0) {
        throw new SourceError(`${where} is not a list of plugins.`)
    }
    const mine: CommunityPlugin[] = []
    raw.forEach((entry: unknown, index) => {
        const at = `${where}, entry ${String(index + 1)}`
        if (!isRecord(entry)) throw new SourceError(`${at} is not an object.`)
        const { id, name, author, repo } = entry
        if (!text(id) || !text(name) || typeof author !== 'string' || typeof repo !== 'string' || !REPO.test(repo)) {
            throw new SourceError(`${at} lacks "id", "name", "author" or an "owner/repository" "repo".`)
        }
        if (isMine(repo, owners)) mine.push({ id, name: name.trim(), repo })
    })
    if (mine.length === 0) {
        throw new SourceError(`${where} has no plugin of ${owners.join(' or ')}: the list or its shape changed.`)
    }
    return mine
}

/** The count of public repositories of a GitHub account (`GET /users/{user}`). */
export function parseGitHubUser(raw: unknown, user: string): number {
    const where = `The GitHub API answer for ${user}`
    if (!isRecord(raw) || typeof raw['login'] !== 'string') {
        throw new SourceError(`${where} has no "login".`)
    }
    if (raw['login'].toLowerCase() !== user.toLowerCase()) {
        throw new SourceError(`${where} is about "${raw['login']}".`)
    }
    if (!count(raw['public_repos'])) {
        throw new SourceError(`${where} has no "public_repos" count.`)
    }
    return raw['public_repos']
}

const INDEX_LINE = new RegExp(
    `^- \\[[^\\]]+\\]\\(${NOTES_ORIGIN.replace(/[.]/gu, '\\.')}/-/llms/([^)]+?)(?:\\.\\d+)?\\.txt\\): (?:([\\d,]+) notes?|notes [\\d,]+ to [\\d,]+ of ([\\d,]+))$`,
    'u'
)

/**
 * The count of public notes of the notes website, from its `llms.txt`: the
 * sum of the counts of the section "Indexes by note type", which lists every
 * published note, one index for each note type (a large type in parts, each
 * part with the total of its type).
 */
export function parseNotesLlms(raw: string): number {
    const where = 'The llms.txt of the notes website'
    const lines = raw.split(/\r?\n/u)
    const start = lines.findIndex((line) => line.trim() === NOTES_INDEX_HEADING)
    if (start === -1) {
        throw new SourceError(`${where} has no section "${NOTES_INDEX_HEADING.slice(3)}".`)
    }
    const totals = new Map<string, number>()
    for (const line of lines.slice(start + 1)) {
        if (line.startsWith('#')) break
        if (line.trim() === '') continue
        const match = INDEX_LINE.exec(line.trim())
        if (match === null) {
            throw new SourceError(`${where} has a line of an unknown shape in its indexes: "${line.trim()}".`)
        }
        const type = match[1] ?? ''
        const total = Number((match[2] ?? match[3] ?? '').replace(/,/gu, ''))
        const known = totals.get(type)
        if (known !== undefined && known !== total) {
            throw new SourceError(`${where} gives two totals for the note type "${type}": ${String(known)} and ${String(total)}.`)
        }
        totals.set(type, total)
    }
    const sum = [...totals.values()].reduce((all, value) => all + value, 0)
    if (totals.size === 0 || sum === 0) {
        throw new SourceError(`${where} lists no note in its indexes.`)
    }
    return sum
}

/** The snapshot that the data files read (`src/sources/snapshot.json`), checked. */
export function parseSnapshot(raw: unknown): Snapshot {
    const where = 'The snapshot of the sources (src/sources/snapshot.json)'
    if (!isRecord(raw)) throw new SourceError(`${where} is not an object.`)
    const { fetchedAt, store, plugins, githubPublicRepos, publicNotes } = raw
    if (typeof fetchedAt !== 'string' || !DATE.test(fetchedAt) || Number.isNaN(Date.parse(fetchedAt))) {
        throw new SourceError(`${where} has no "fetchedAt" date.`)
    }
    if (!Array.isArray(store) || !Array.isArray(plugins) || !count(githubPublicRepos) || !count(publicNotes)) {
        throw new SourceError(`${where} lacks "store", "plugins", "githubPublicRepos" or "publicNotes".`)
    }
    const products = store.map((product: unknown) => {
        if (!isRecord(product) || !text(product['id']) || !text(product['name']) || !httpsUrl(product['href']) || !text(product['category'])) {
            throw new SourceError(`${where} has a store product without "id", "name", "href" or "category".`)
        }
        return { id: product['id'], name: product['name'], href: product['href'], category: product['category'] }
    })
    const mine = plugins.map((plugin: unknown) => {
        if (!isRecord(plugin) || !text(plugin['id']) || !text(plugin['name']) || typeof plugin['repo'] !== 'string' || !REPO.test(plugin['repo'])) {
            throw new SourceError(`${where} has a plugin without "id", "name" or "repo".`)
        }
        if (!isMine(plugin['repo'])) {
            throw new SourceError(`${where} has the plugin ${plugin['repo']}, whose owner is not ${PLUGIN_OWNERS.join(' or ')}.`)
        }
        return { id: plugin['id'], name: plugin['name'], repo: plugin['repo'] }
    })
    return { fetchedAt, store: products, plugins: mine, githubPublicRepos, publicNotes }
}
