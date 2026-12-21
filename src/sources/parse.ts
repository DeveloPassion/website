// The parsers of the sources and of the snapshot. Each one checks the shape
// of what it reads and throws a `SourceError` that says what is wrong: a
// source with a wrong shape stops the build, as a source that does not answer.
// This module runs in the build, the tests and the Worker: no Node module.

import { NOTES_INDEX_HEADING, NOTES_ORIGIN, PLUGIN_OWNERS, STORE_LINK_HOSTS } from './config.ts'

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

/** One testimonial of the store feed, as the site keeps it: no avatar, no social handle. */
export interface Testimonial {
    readonly productId: string
    /** The name of the product in the testimonials feed. */
    readonly productName: string
    readonly productUrl: string
    readonly author: string
    readonly role: string | null
    readonly company: string | null
    /** The quote, in English, on one line. */
    readonly quote: string
    readonly featured: boolean
    /** Where the quote was given, a plain https link, or `null`. */
    readonly sourceUrl: string | null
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
    readonly testimonials: readonly Testimonial[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown): value is string {
    return typeof value === 'string' && value.trim() !== ''
}

/** A run of white space that holds a control character (line breaks included) or a line or paragraph separator. */
const BREAK_RUN = /\s*[\p{Cc}\p{Zl}\p{Zp}][\s\p{Cc}\p{Zl}\p{Zp}]*/gu

/** Invisible format characters: zero-width spaces and joiners, the bidirectional controls, soft hyphens, tag characters. */
const FORMAT = /\p{Cf}/gu

/**
 * A name or a label from an outside source, on one line: the invisible
 * format characters are dropped, each run of white space that holds a control
 * character becomes one space, and the ends are trimmed. Such a text cannot
 * add a heading or a list item to the Markdown files for agents, nor hide
 * text from a reader. `undefined` for a value that is not a string.
 */
export function plainText(value: unknown): string | undefined {
    return typeof value === 'string' ? value.replace(FORMAT, '').replace(BREAK_RUN, ' ').trim() : undefined
}

/** A link of the store feed: https, on one of `STORE_LINK_HOSTS`, with no user name or port, and in its plain form. */
function storeLink(value: unknown): value is string {
    if (typeof value !== 'string') return false
    try {
        const url = new URL(value)
        return (
            url.protocol === 'https:' &&
            url.username === '' &&
            url.password === '' &&
            url.port === '' &&
            STORE_LINK_HOSTS.includes(url.hostname) &&
            url.href === value
        )
    } catch {
        return false
    }
}

/** A link to the place of a quote: https, no user name or port, in its plain form, any host. */
function sourceLink(value: unknown): value is string {
    if (typeof value !== 'string') return false
    try {
        const url = new URL(value)
        return url.protocol === 'https:' && url.username === '' && url.password === '' && url.port === '' && url.href === value
    } catch {
        return false
    }
}

const STORE_LINK_RULE = `https "href" on ${STORE_LINK_HOSTS.join(', ')}`

function count(value: unknown): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

/** A text that may be `null` or absent: `null` for both, a string for a real text, `undefined` when the value is wrong. */
function optionalText(value: unknown): string | null | undefined {
    if (value === null || value === undefined) return null
    const clean = plainText(value)
    if (clean === undefined) return undefined
    return clean === '' ? null : clean
}

const ID = /^[a-z0-9][a-z0-9-]*$/u
/** `owner/repository` on GitHub; `.` and `..` are not repository names. */
const REPO = /^[A-Za-z0-9_.-]+\/(?!\.{1,2}$)[A-Za-z0-9_.-]+$/u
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
        const { id, href } = product
        const name = plainText(product['name'])
        const category = plainText(product['mainCategory'])
        if (typeof id !== 'string' || !ID.test(id)) throw new SourceError(`${at} has no valid "id".`)
        if (seen.has(id)) throw new SourceError(`${where} lists the id "${id}" twice.`)
        seen.add(id)
        if (!text(name)) throw new SourceError(`${at} ("${id}") has no "name".`)
        if (!storeLink(href)) throw new SourceError(`${at} ("${id}") has no ${STORE_LINK_RULE}.`)
        if (!text(category)) throw new SourceError(`${at} ("${id}") has no "mainCategory".`)
        return { id, name, href, category }
    })
}

/**
 * One testimonial of a feed or of the snapshot, checked. `at` says where it
 * is, for the error messages.
 */
function parseTestimonial(entry: unknown, at: string): Testimonial {
    if (!isRecord(entry)) throw new SourceError(`${at} is not an object.`)
    const { productId, productUrl, sourceUrl } = entry
    const productName = plainText(entry['productName'])
    const author = plainText(entry['author'])
    const quote = plainText(entry['quote'])
    const role = optionalText(entry['role'])
    const company = optionalText(entry['company'])
    if (typeof productId !== 'string' || !ID.test(productId)) throw new SourceError(`${at} has no valid "productId".`)
    if (!text(productName)) throw new SourceError(`${at} ("${productId}") has no "productName".`)
    if (!storeLink(productUrl)) throw new SourceError(`${at} ("${productId}") has no ${STORE_LINK_RULE.replace('"href"', '"productUrl"')}.`)
    if (!text(author)) throw new SourceError(`${at} ("${productId}") has no "author".`)
    if (!text(quote)) throw new SourceError(`${at} ("${productId}") has no "quote".`)
    if (role === undefined || company === undefined) throw new SourceError(`${at} ("${productId}") has a wrong "role" or "company".`)
    if (typeof entry['featured'] !== 'boolean') throw new SourceError(`${at} ("${productId}") has no "featured" flag.`)
    if (sourceUrl !== null && sourceUrl !== undefined && !sourceLink(sourceUrl)) {
        throw new SourceError(`${at} ("${productId}") has a "sourceUrl" that is not a plain https link.`)
    }
    return {
        productId,
        productName,
        productUrl,
        author,
        role,
        company,
        quote,
        featured: entry['featured'],
        sourceUrl: typeof sourceUrl === 'string' ? sourceUrl : null
    }
}

/** The testimonials feed of the store (`testimonials.json`). The order of the feed is kept. */
export function parseTestimonials(raw: unknown): Testimonial[] {
    const where = 'The testimonials feed'
    if (!isRecord(raw) || !Array.isArray(raw['testimonials'])) {
        throw new SourceError(`${where} has no "testimonials" list.`)
    }
    const list = raw['testimonials'] as unknown[]
    if (list.length === 0) throw new SourceError(`${where} has an empty "testimonials" list.`)
    if (raw['count'] !== undefined && raw['count'] !== list.length) {
        throw new SourceError(`${where} says "count": ${String(raw['count'])}, but lists ${String(list.length)} testimonials.`)
    }
    const testimonials = list.map((entry, index) => parseTestimonial(entry, `${where}, testimonial ${String(index + 1)}`))
    if (!testimonials.some((testimonial) => testimonial.featured)) {
        throw new SourceError(`${where} has no featured testimonial: the home page needs some.`)
    }
    return testimonials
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
        const { author, repo } = entry
        const id = plainText(entry['id'])
        const name = plainText(entry['name'])
        if (!text(id) || !text(name) || typeof author !== 'string' || typeof repo !== 'string' || !REPO.test(repo)) {
            throw new SourceError(`${at} lacks "id", "name", "author" or an "owner/repository" "repo".`)
        }
        if (isMine(repo, owners)) mine.push({ id, name, repo })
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
    const { fetchedAt, store, plugins, githubPublicRepos, publicNotes, testimonials } = raw
    if (typeof fetchedAt !== 'string' || !DATE.test(fetchedAt) || Number.isNaN(Date.parse(fetchedAt))) {
        throw new SourceError(`${where} has no "fetchedAt" date.`)
    }
    if (!Array.isArray(store) || !Array.isArray(plugins) || !count(githubPublicRepos) || !count(publicNotes)) {
        throw new SourceError(`${where} lacks "store", "plugins", "githubPublicRepos" or "publicNotes".`)
    }
    if (!Array.isArray(testimonials)) throw new SourceError(`${where} lacks "testimonials".`)
    const quotes = testimonials.map((entry: unknown, index) => parseTestimonial(entry, `${where}, testimonial ${String(index + 1)}`))
    const products = store.map((product: unknown) => {
        const id = isRecord(product) ? plainText(product['id']) : undefined
        const name = isRecord(product) ? plainText(product['name']) : undefined
        const category = isRecord(product) ? plainText(product['category']) : undefined
        if (!isRecord(product) || !text(id) || !text(name) || typeof product['href'] !== 'string' || !text(category)) {
            throw new SourceError(`${where} has a store product without "id", "name", "href" or "category".`)
        }
        const href = product['href']
        if (!storeLink(href)) throw new SourceError(`${where} has the store product "${id}" with no ${STORE_LINK_RULE}.`)
        return { id, name, href, category }
    })
    const mine = plugins.map((plugin: unknown) => {
        const id = isRecord(plugin) ? plainText(plugin['id']) : undefined
        const name = isRecord(plugin) ? plainText(plugin['name']) : undefined
        if (!isRecord(plugin) || !text(id) || !text(name) || typeof plugin['repo'] !== 'string' || !REPO.test(plugin['repo'])) {
            throw new SourceError(`${where} has a plugin without "id", "name" or "repo".`)
        }
        if (!isMine(plugin['repo'])) {
            throw new SourceError(`${where} has the plugin ${plugin['repo']}, whose owner is not ${PLUGIN_OWNERS.join(' or ')}.`)
        }
        return { id, name, repo: plugin['repo'] }
    })
    return { fetchedAt, store: products, plugins: mine, githubPublicRepos, publicNotes, testimonials: quotes }
}
