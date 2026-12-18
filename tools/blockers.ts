#!/usr/bin/env bun
/**
 * Lists what must be settled before the launch:
 * 1. every `[NEED: ...]` marker of the dictionaries (`src/copy/`) and the data
 *    files (`src/data/`), made with `need()` (`src/lib/need.ts`);
 * 2. every item of a data file with `confirmed: false`: it still shows on its
 *    pages until it is confirmed.
 * One line for each, with its pages. Exits 1 while one is open, 0 when none is left.
 *
 * Usage: bun run blockers
 */
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { COPY } from '../src/copy/index.ts'
import { DATA, DATA_FILES } from '../src/data/check.ts'
import { pathOf, ROUTES, type PageId } from '../src/i18n/routes.ts'
import { findNeeds, needLabel, type FoundNeed } from '../src/lib/need.ts'

/** The open markers, one for each page and fact (a marker shared by both languages counts once). */
export function openNeeds(): FoundNeed[] {
    const found = [
        ...Object.entries(COPY).flatMap(([name, dictionary]) => findNeeds(dictionary, `copy.${name}`)),
        ...Object.entries(DATA).flatMap(([name, value]) => findNeeds(value, `data.${name}`))
    ]
    const seen = new Set<string>()
    return found.filter((entry) => {
        const key = `${entry.page}\n${entry.need}`
        if (seen.has(key)) {
            return false
        }
        seen.add(key)
        return true
    })
}

/** The source of a component, and the pages it shows on. */
export interface Component {
    readonly name: string
    readonly pages: readonly PageId[]
    readonly source: string
}

/** An item with `confirmed: false`, where it sits and the pages that show it. */
export interface Unconfirmed {
    /** `file.EXPORT[index]`, as `src/data/check.ts` names the exports. */
    readonly path: string
    readonly label: string
    readonly pages: readonly PageId[]
}

const PAGE_IDS: readonly PageId[] = ROUTES.map((route) => route.id)

/** The pages of a component: `WorkWithMePage.astro` shows on `work-with-me`; the header, the footer and the layout on every page. */
export function pagesOfComponent(file: string): readonly PageId[] {
    if (/^(?:Header|Footer|Base)\.astro$/u.test(file)) {
        return PAGE_IDS
    }
    const name = /^(\w+)Page\.astro$/u.exec(file)?.[1]
    if (name === undefined) {
        return []
    }
    const id = name.replace(/(?<=[A-Za-z])(?=[A-Z])/gu, '-').toLowerCase()
    return PAGE_IDS.filter((page) => page === id)
}

/** The components of the site, with their pages. */
export function siteComponents(): Component[] {
    const folders = ['../src/components/', '../src/layouts/']
    return folders.flatMap((folder) => {
        const dir = fileURLToPath(new URL(folder, import.meta.url))
        return readdirSync(dir)
            .filter((file) => file.endsWith('.astro'))
            .map((file) => ({ name: file, pages: pagesOfComponent(file), source: readFileSync(`${dir}${file}`, 'utf8') }))
    })
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Every object with `confirmed: false` under `value`, with its path. */
function findFlagged(value: unknown, path: string): { path: string; item: Record<string, unknown> }[] {
    if (Array.isArray(value)) {
        return value.flatMap((entry, index) => findFlagged(entry, `${path}[${String(index)}]`))
    }
    if (!isRecord(value)) {
        return []
    }
    if (value['confirmed'] === false) {
        return [{ path, item: value }]
    }
    return Object.entries(value).flatMap(([key, entry]) => findFlagged(entry, `${path}.${key}`))
}

/** The English text of an item, for the list: its text, label, title, name or id. */
function labelOf(item: Record<string, unknown>): string {
    const id = typeof item['id'] === 'string' ? item['id'] : undefined
    for (const key of ['text', 'label', 'title', 'name']) {
        const value = item[key]
        const text = isRecord(value) ? value['en'] : value
        if (typeof text === 'string') {
            return id === undefined ? `"${text}"` : `${id}: "${text}"`
        }
    }
    return id ?? '(no label)'
}

/** Whether a value holds the string `id` somewhere. */
function holds(value: unknown, id: string): boolean {
    if (value === id) return true
    if (Array.isArray(value)) return value.some((entry) => holds(entry, id))
    if (isRecord(value)) return Object.values(value).some((entry) => holds(entry, id))
    return false
}

const word = (name: string): RegExp => new RegExp(`\\b${name.replace(/[$]/gu, '\\$&')}\\b`, 'u')

/**
 * The items with `confirmed: false` of the data, with the pages that show
 * them. A component shows an item when its source names:
 * 1. the export of the item;
 * 2. the id of the item, in quotes, and the component imports the data file of the item;
 * 3. another export that holds the id (a list of ids, a family that counts a
 *    number), or a function of the data file of that export when it is
 *    another file;
 * 4. for an item with no id: a function of the data file of the item.
 */
export function findUnconfirmed(
    data: Readonly<Record<string, unknown>>,
    files: Readonly<Record<string, Readonly<Record<string, unknown>>>>,
    components: readonly Component[]
): Unconfirmed[] {
    const functionsOf = (file: string): string[] =>
        Object.entries(files[file] ?? {})
            .filter(([, value]) => typeof value === 'function')
            .map(([name]) => name)
    const names = (source: string, list: readonly string[]): boolean => list.some((name) => word(name).test(source))
    const imports = (source: string, file: string): boolean => source.includes(`/data/${file}.ts'`)

    return Object.entries(data).flatMap(([key, value]) => {
        const [file = '', exportName = ''] = key.split('.')
        return findFlagged(value, key).map(({ path, item }) => {
            const id = typeof item['id'] === 'string' ? item['id'] : undefined
            const holders = Object.entries(data)
                .filter(([other, otherValue]) => other !== key && id !== undefined && holds(otherValue, id))
                .map(([other]) => other.split('.') as [string, string])
            const shown = components.filter(({ source }) => {
                if (names(source, [exportName])) return true
                if (id === undefined) return imports(source, file) && names(source, functionsOf(file))
                if (imports(source, file) && (source.includes(`'${id}'`) || source.includes(`"${id}"`))) return true
                // The functions of the file of the item read the item itself (`numberById`): they do not count here.
                return holders.some(([holderFile, holder]) =>
                    names(source, [holder, ...(holderFile === file ? [] : functionsOf(holderFile))])
                )
            })
            const pages = PAGE_IDS.filter((page) => shown.some((component) => component.pages.includes(page)))
            return { path, label: labelOf(item), pages }
        })
    })
}

/** The items with `confirmed: false` of the site's data files. */
export function openUnconfirmed(): Unconfirmed[] {
    return findUnconfirmed(DATA, DATA_FILES, siteComponents())
}

if (import.meta.main) {
    const needs = openNeeds()
    for (const entry of needs) {
        console.log(`${entry.page} (${pathOf(entry.page, 'en')}): ${needLabel(entry)}  [${entry.path}]`)
    }
    const unconfirmed = openUnconfirmed()
    for (const entry of unconfirmed) {
        const pages = entry.pages.length === 0 ? 'no page found' : entry.pages.map((page) => `${page} (${pathOf(page, 'en')})`).join(', ')
        console.log(`${pages}: not confirmed: ${entry.label}  [${entry.path}]`)
    }
    console.log(
        needs.length === 0 && unconfirmed.length === 0
            ? 'Nothing open.'
            : `${String(needs.length)} open markers, ${String(unconfirmed.length)} items not confirmed.`
    )
    process.exit(needs.length === 0 && unconfirmed.length === 0 ? 0 : 1)
}
