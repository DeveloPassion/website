// The route table: the one source of the paths of the pages, in English and
// in French (section 2.1 of `documentation/site-map.md`). The navigation, the
// language switcher, the `hreflang` links and the pages read it. A new page
// gets its row here first.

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
