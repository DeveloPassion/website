// The route table: the one source of the paths of the pages, in English and
// in French (section 2.1 of `documentation/site-map.md`). The navigation, the
// language switcher, the `hreflang` links and the pages read it. A new page
// gets its row here first.

import type { FamilyId } from '../data/catalog.ts'
import type { ServiceId } from '../data/services.ts'
import type { Lang } from './lang.ts'

export interface Route {
    readonly id: string
    readonly en: string
    readonly fr: string
}

export const ROUTES = [
    { id: 'home', en: '/', fr: '/fr/' },
    { id: 'work-with-me', en: '/work-with-me/', fr: '/fr/travailler-avec-moi/' },
    { id: 'media-kit', en: '/media-kit/', fr: '/fr/kit-presse/' },
    { id: 'services', en: '/services/', fr: '/fr/services/' },
    { id: 'about', en: '/about/', fr: '/fr/a-propos/' },
    { id: 'what-i-make', en: '/what-i-make/', fr: '/fr/ce-que-je-cree/' },
    { id: 'testimonials', en: '/testimonials/', fr: '/fr/temoignages/' },
    { id: 'contact', en: '/contact/', fr: '/fr/contact/' },
    { id: 'support', en: '/support/', fr: '/fr/assistance/' },
    { id: 'legal', en: '/legal/', fr: '/fr/mentions-legales/' },
    { id: 'privacy', en: '/privacy/', fr: '/fr/confidentialite/' },
    { id: 'accessibility', en: '/accessibility/', fr: '/fr/accessibilite/' },
    { id: 'terms', en: '/terms/', fr: '/fr/conditions-generales/' }
] as const satisfies readonly Route[]

export type PageId = (typeof ROUTES)[number]['id']

/** The anchors of the sections of a page that other pages link to, in each language. */
export const ANCHORS = {
    'feature-me': { page: 'work-with-me', en: 'feature-me', fr: 'me-inviter' },
    'sponsor-or-deal': {
        page: 'work-with-me',
        en: 'sponsor-or-deal',
        fr: 'sponsoriser-ou-partenariat'
    },
    partner: { page: 'work-with-me', en: 'partner', fr: 'collaborer' }
} as const satisfies Readonly<
    Record<string, { readonly page: PageId; readonly en: string; readonly fr: string }>
>

export type AnchorId = keyof typeof ANCHORS

/**
 * The other sections that links point to: each service and the formats on the
 * services page, each family on the catalog page. Their ids are the same in
 * both languages (the ids of the data files). The compiler asks for a row for
 * each service and each family.
 */
export const SECTION_ANCHORS = {
    'ai-adoption': { page: 'services' },
    'pkm-coaching': { page: 'services' },
    'fractional-cto': { page: 'services' },
    software: { page: 'services' },
    formats: { page: 'services' },
    products: { page: 'what-i-make' },
    'free-resources': { page: 'what-i-make' },
    courses: { page: 'what-i-make' },
    books: { page: 'what-i-make' },
    sites: { page: 'what-i-make' },
    newsletter: { page: 'what-i-make' },
    community: { page: 'what-i-make' },
    plugins: { page: 'what-i-make' },
    'open-source': { page: 'what-i-make' }
} as const satisfies Readonly<Record<ServiceId | FamilyId | 'formats', { readonly page: PageId }>>

export type SectionId = keyof typeof SECTION_ANCHORS

/** The id of a section on its page, in both languages. */
export function sectionId(id: SectionId): string {
    return id
}

/** The link to a section from its own page: `#formats`. */
export function sectionHash(id: SectionId): string {
    return `#${sectionId(id)}`
}

/** The link to a section from any page, in a language: `/services/#formats`. */
export function sectionHref(id: SectionId, lang: Lang): string {
    return `${pathOf(SECTION_ANCHORS[id].page, lang)}${sectionHash(id)}`
}

/** The not found page of each language: the host serves the nearest `404.html`. */
export const NOT_FOUND_FILE: Readonly<Record<Lang, string>> = { en: '/404.html', fr: '/fr/404.html' }

/** The path of a page in a language. */
export function pathOf(id: PageId, lang: Lang): string {
    const route = ROUTES.find((row) => row.id === id)
    if (route === undefined) {
        throw new Error(`No route for the page "${id}"`)
    }
    return route[lang]
}

/** The link to a section of a page, in a language. */
export function anchorHref(id: AnchorId, lang: Lang): string {
    const anchor = ANCHORS[id]
    return `${pathOf(anchor.page, lang)}#${anchor[lang]}`
}

/** The page and the language of a path, or `undefined` for a path that is not in the table. */
export function routeOfPath(path: string): { id: PageId; lang: Lang } | undefined {
    for (const route of ROUTES) {
        if (route.en === path) return { id: route.id, lang: 'en' }
        if (route.fr === path) return { id: route.id, lang: 'fr' }
    }
    return undefined
}
