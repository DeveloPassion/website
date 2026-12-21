// The entries of the command palette, one list for each language, built at
// build time from the data files (section 4.5 of `documentation/site-map.md`):
// the pages, the three sections of Work with me, the services whose switch is
// on, the families and the items of the catalog, the official profiles, and
// the actions. Labels come from the dictionary (`src/i18n/ui.ts`) and the
// data files; nothing here holds a text of its own.
//
// The palette reads this list through a virtual module (see
// `src/integrations/palette-data.ts`): the browser gets the entries of one
// language as data, not this file. Any other reader of the site (the files
// for agents, `/mcp`) can call `paletteEntries()` too.

import { CONTACT } from '../data/contact.ts'
import { FAMILIES, ITEMS, type FamilyId, type Item } from '../data/catalog.ts'
import { PROFILES } from '../data/profiles.ts'
import { enabledService, enabledServices, SERVICES, type Service } from '../data/services.ts'
import { otherLang, type Lang } from '../i18n/lang.ts'
import { ANCHORS, anchorHref, pathOf, type AnchorId, type PageId } from '../i18n/routes.ts'
import { fill, UI, type UiLabels } from '../i18n/ui.ts'

/** The groups of the palette, in the order of the list with no query. */
export type GroupId =
    | 'pages'
    | 'work'
    | 'services'
    | 'make'
    | `family:${FamilyId}`
    | 'profiles'
    | 'actions'

/** What an action entry does: the mode and the theme are buttons, the language is a link. */
export type ActionId = 'mode-light' | 'mode-dark' | 'theme' | 'language'

export interface PaletteGroup {
    readonly id: GroupId
    readonly label: string
}

export interface PaletteEntry {
    /** Stable across the languages: the same id names the same thing in English and in French. */
    readonly id: string
    readonly group: GroupId
    readonly name: string
    /** A short second line: the line of a catalog item, the audience of a service. */
    readonly hint?: string
    /** The target. An entry with an `href` is a link (`a href`). */
    readonly href?: string
    /** True when the target is on another site, or is an email address. */
    readonly external?: boolean
    /** The action of the entry. `language` is a link too: the palette points it to the same page in the other language. */
    readonly action?: ActionId
    /** The language of the name, when it is not the language of the page. */
    readonly nameLang?: Lang
    /** The language of the hint, when it is not the language of the page (a catalog line with no French version). */
    readonly hintLang?: Lang
}

/** The labels of the palette itself, in one language. */
export type PaletteLabels = Readonly<
    Pick<UiLabels['palette'], 'label' | 'input' | 'list' | 'result' | 'results' | 'empty' | 'keys'>
> & {
    /** The language of the labels: the language of the page. */
    readonly lang: Lang
}

/** What the browser gets: the labels, the groups and the entries of one language. */
export interface PaletteData {
    readonly labels: PaletteLabels
    readonly groups: readonly PaletteGroup[]
    readonly entries: readonly PaletteEntry[]
}

/** The sources of the list. The tests give their own, to switch a service off. */
export interface PaletteSources {
    readonly services: readonly Service[]
    readonly items: readonly Item[]
}

const DEFAULT_SOURCES: PaletteSources = { services: SERVICES, items: ITEMS }

/** The pages, in the order of the header, then the footer. */
const PAGES: readonly PageId[] = [
    'home',
    'work-with-me',
    'services',
    'what-i-make',
    'about',
    'testimonials',
    'contact',
    'media-kit',
    'support',
    'legal',
    'privacy',
    'accessibility',
    'terms'
]

/**
 * A catalog item that is also a service: it shows only when its service is
 * switched on (rule 6 of `AGENTS.md`).
 */
export const SERVICE_ITEMS: Readonly<Record<string, Service['id']>> = { 'pkm-coaching': 'pkm-coaching' }

function pageName(id: PageId, ui: UiLabels): string {
    const nav: Readonly<Record<string, string>> = ui.nav
    const pages: Readonly<Record<string, string>> = ui.pages
    const name = nav[id] ?? pages[id]
    if (name === undefined) throw new Error(`No palette name for the page "${id}"`)
    return name
}

/** An address without its scheme, its `www.` and its last slash: `github.com/dsebastien`. */
export function shortAddress(href: string): string {
    const url = new URL(href)
    const path = url.pathname === '/' ? '' : url.pathname.replace(/\/$/u, '')
    return `${url.host.replace(/^www\./u, '')}${path}`
}

/** The groups of the palette in a language, in their order. */
export function paletteGroups(lang: Lang): PaletteGroup[] {
    const groups = UI[lang].palette.groups
    return [
        { id: 'pages', label: groups.pages },
        { id: 'work', label: groups.work },
        { id: 'services', label: groups.services },
        { id: 'make', label: groups.make },
        ...FAMILIES.map((family) => ({ id: `family:${family.id}` as const, label: family.name[lang] })),
        { id: 'profiles', label: groups.profiles },
        { id: 'actions', label: groups.actions }
    ]
}

/** The entries of the palette in a language, in the order of the groups. */
export function paletteEntries(lang: Lang, sources: PaletteSources = DEFAULT_SOURCES): PaletteEntry[] {
    const ui = UI[lang]
    const palette = ui.palette
    const entries: PaletteEntry[] = []

    for (const id of PAGES) {
        entries.push({ id: `page:${id}`, group: 'pages', name: pageName(id, ui), href: pathOf(id, lang) })
    }

    for (const id of Object.keys(ANCHORS) as AnchorId[]) {
        entries.push({ id: `work:${id}`, group: 'work', name: palette.doors[id], href: anchorHref(id, lang) })
    }

    for (const service of enabledServices(sources.services)) {
        entries.push({
            id: `service:${service.id}`,
            group: 'services',
            name: service.name[lang],
            hint: service.audience[lang],
            href: `${pathOf('services', lang)}#${service.id}`
        })
    }

    for (const family of FAMILIES) {
        entries.push({
            id: `family:${family.id}`,
            group: 'make',
            name: family.name[lang],
            hint: family.blurb[lang],
            href: `${pathOf('what-i-make', lang)}#${family.id}`
        })
    }

    // Every item of the catalog, in the order of its families: the items that
    // the catalog page shows as a line, and the store items that it links in
    // another way (rule 5 of `src/data/catalog.ts`).
    for (const family of FAMILIES) {
        for (const item of sources.items) {
            if (item.family !== family.id) continue
            const service = SERVICE_ITEMS[item.id]
            if (service !== undefined && enabledService(service, sources.services) === undefined) continue
            const line = item.line[lang]
            const nameLang = item.lang ?? 'en'
            entries.push({
                id: `item:${item.id}`,
                group: `family:${family.id}`,
                name: item.name,
                hint: line ?? item.line.en,
                href: item.href,
                external: true,
                ...(nameLang === lang ? {} : { nameLang }),
                ...(line === undefined ? { hintLang: 'en' as const } : {})
            })
        }
    }

    for (const profile of PROFILES) {
        entries.push({
            id: `profile:${profile.id}`,
            group: 'profiles',
            name: profile.name,
            hint: shortAddress(profile.href),
            href: profile.href,
            external: true
        })
    }

    const other = otherLang(lang)
    entries.push(
        {
            id: 'action:write',
            group: 'actions',
            name: palette.actions.write,
            hint: CONTACT.email,
            href: `mailto:${CONTACT.email}`,
            external: true
        },
        {
            id: 'action:book',
            group: 'actions',
            name: palette.actions.book,
            hint: fill(palette.actions.bookHint, { minutes: CONTACT.booking.minutes }),
            href: CONTACT.booking.href,
            external: true
        },
        {
            id: 'action:language',
            group: 'actions',
            name: palette.actions.language,
            hint: palette.actions.languageHint,
            // The home page of the other language; the palette points it to the same page.
            href: pathOf('home', other),
            action: 'language',
            nameLang: other
        },
        { id: 'action:mode-light', group: 'actions', name: ui.controls.toLight, action: 'mode-light' },
        { id: 'action:mode-dark', group: 'actions', name: ui.controls.toDark, action: 'mode-dark' },
        {
            id: 'action:theme',
            group: 'actions',
            name: palette.actions.theme,
            hint: palette.actions.themeHint,
            action: 'theme'
        }
    )
    return entries
}

/** The data of the palette in a language: what the browser loads at the first opening. */
export function paletteData(lang: Lang, sources: PaletteSources = DEFAULT_SOURCES): PaletteData {
    const { label, input, list, result, results, empty, keys } = UI[lang].palette
    return {
        labels: { label, input, list, result, results, empty, keys, lang },
        groups: paletteGroups(lang),
        entries: paletteEntries(lang, sources)
    }
}
