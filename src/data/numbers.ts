// The numbers that only I know, each with the date of its last check
// (`checked`, `YYYY-MM-DD`). Rule of the site map (section 3.6): a page shows
// the date with the number; a number with no source and no date stays out.
// A number that a build can compute (store feed, Obsidian community list,
// GitHub) moves to its source in a later step. `confirmed: false` marks a
// number that is not confirmed yet: it still shows, and `bun run blockers`
// lists it.

import type { Text } from '../i18n/lang.ts'

export type NumberId =
    | 'years-in-it'
    | 'newsletter-readers'
    | 'osk-owners'
    | 'knowii-members'
    | 'obsidian-plugins'
    | 'books'
    | 'github-repositories'
    | 'concepts'
    | 'public-notes'

export interface HandNumber {
    readonly id: NumberId
    readonly value: number
    /** `true` when the number is a floor: "2,000+". */
    readonly plus: boolean
    readonly label: Text
    readonly checked: string
    /**
     * A period that the page shows instead of the date of the check: from a
     * year ("since 2006"), or from a year to a year ("2019 to 2026").
     */
    readonly period?: { readonly from: number; readonly to?: number }
    readonly confirmed: boolean
    /** A short form of the number in each language, where the copy rounds it: "20K". */
    readonly short?: Text
}

export const NUMBERS: readonly HandNumber[] = [
    {
        id: 'years-in-it',
        value: 20,
        plus: false,
        label: { en: 'years in IT', fr: "ans dans l'informatique" },
        checked: '2026-12-18',
        period: { from: 2006 },
        confirmed: true
    },
    {
        id: 'newsletter-readers',
        value: 2000,
        plus: true,
        label: {
            en: 'people get my newsletter by email',
            fr: 'personnes reçoivent ma newsletter par e-mail'
        },
        checked: '2026-12-16',
        confirmed: true
    },
    {
        id: 'osk-owners',
        value: 1000,
        plus: true,
        label: {
            en: 'people use the Obsidian Starter Kit',
            fr: "personnes utilisent l'Obsidian Starter Kit"
        },
        checked: '2026-12-18',
        confirmed: false
    },
    {
        id: 'knowii-members',
        value: 570,
        plus: true,
        label: {
            en: 'members in the Knowii Community',
            fr: 'membres de la Knowii Community'
        },
        checked: '2026-12-18',
        confirmed: false
    },
    {
        id: 'obsidian-plugins',
        value: 22,
        plus: false,
        label: {
            en: 'Obsidian plugins on the community site',
            fr: 'plugins Obsidian sur le site de la communauté'
        },
        checked: '2026-12-17',
        confirmed: true
    },
    {
        id: 'books',
        value: 4,
        plus: false,
        label: { en: 'books published', fr: 'livres publiés' },
        checked: '2026-12-18',
        period: { from: 2019, to: 2026 },
        confirmed: true
    },
    {
        id: 'github-repositories',
        value: 211,
        plus: false,
        label: {
            en: 'public repositories on GitHub',
            fr: 'dépôts publics sur GitHub'
        },
        checked: '2026-12-17',
        confirmed: true
    },
    {
        id: 'concepts',
        value: 4146,
        plus: false,
        label: {
            en: 'concepts on concepts.dsebastien.net',
            fr: 'concepts sur concepts.dsebastien.net'
        },
        checked: '2026-12-17',
        confirmed: true
    },
    {
        // The public notes of notes.dsebastien.net: a later step computes it at each build.
        id: 'public-notes',
        value: 20000,
        plus: false,
        label: {
            en: 'public notes on notes.dsebastien.net',
            fr: 'notes publiques sur notes.dsebastien.net'
        },
        checked: '2026-12-18',
        confirmed: true,
        short: { en: '20K', fr: '20\u202F000' }
    }
]

/** The numbers of the band of the home page, in this order. */
export const HOME_BAND: readonly NumberId[] = [
    'years-in-it',
    'newsletter-readers',
    'osk-owners',
    'knowii-members',
    'obsidian-plugins',
    'books'
]

/** A number by its id. */
export function numberById(id: NumberId): HandNumber {
    const entry = NUMBERS.find((number) => number.id === id)
    if (entry === undefined) {
        throw new Error(`No number "${id}"`)
    }
    return entry
}
