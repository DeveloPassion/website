// The numbers of the site. Rule of the site map (section 3.6): a page shows
// the date with the number; a number with no source and no date stays out.
// 1. A number that only I know has the date of its last check (`checked`,
//    `YYYY-MM-DD`). `confirmed: false` marks a number that is not confirmed
//    yet: it still shows, and `bun run blockers` lists it.
// 2. A number that a build can compute comes from its source (`source`): the
//    Obsidian community list, GitHub, the notes website (through the snapshot
//    of `src/sources/`, written before each build) or the catalog itself. Its
//    `checked` is the date of the build that read the source.

import { formatNumber, type Lang, type Text } from '../i18n/lang.ts'
import { SNAPSHOT } from '../sources/snapshot.ts'
import { itemCount } from './catalog.ts'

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

/** Where a computed number comes from. */
export type NumberSource = 'obsidian-community' | 'github' | 'notes-website' | 'catalog'

export interface HandNumber {
    readonly id: NumberId
    readonly value: number
    /** `true` when the number is a floor: "6,000+". */
    readonly plus: boolean
    readonly label: Text
    readonly checked: string
    /**
     * A period that the page shows instead of the date of the check: from a
     * year ("since 2006"), or from a year to a year ("2019 to 2026").
     */
    readonly period?: { readonly from: number; readonly to?: number }
    readonly confirmed: boolean
    /** The rounded forms of a count that the copy shows rounded, from `roundedForms()`. */
    readonly rounded?: RoundedForms
    /** The source of a computed number. A number without it is a hand number. */
    readonly source?: NumberSource
}

/** The date of the build that read the sources: the date of each computed number. */
const BUILD_DATE = SNAPSHOT.fetchedAt

/**
 * The two forms of a rounded count in each language. `short` is a floor with
 * a plus sign, for a stat or a line: "20K+", "20 000+". `plain` is the same
 * floor without the sign, for a sentence such as "Plus de 20 000".
 */
export interface RoundedForms {
    readonly short: Text
    readonly plain: Text
}

/**
 * A count rounded down to the ten thousand ("20K+" for 21,683), or to the
 * thousand below 10,000 ("9K+" for 9,500). Below 1,000 the count stays as
 * it is, without the sign: a floor of zero says nothing.
 */
export function roundedForms(value: number): RoundedForms {
    if (value < 1000) {
        const plain: Text = { en: formatNumber(value, 'en'), fr: formatNumber(value, 'fr') }
        return { short: plain, plain }
    }
    const step = value < 10_000 ? 1000 : 10_000
    const floor = Math.floor(value / step) * step
    const plain: Text = { en: formatNumber(floor, 'en'), fr: formatNumber(floor, 'fr') }
    return {
        short: { en: `${String(floor / 1000)}K+`, fr: `${plain.fr}+` },
        plain
    }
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
        // The readers of every channel: email, LinkedIn, Medium, Substack and more.
        value: 6000,
        plus: true,
        label: {
            en: 'people read my newsletter',
            fr: 'personnes lisent ma newsletter'
        },
        checked: '2026-12-20',
        confirmed: true
    },
    {
        id: 'osk-owners',
        value: 1000,
        plus: true,
        label: {
            en: 'people bought the Obsidian Starter Kit',
            fr: "personnes ont acheté l'Obsidian Starter Kit"
        },
        checked: '2026-12-18',
        confirmed: true
    },
    {
        id: 'knowii-members',
        value: 600,
        plus: true,
        label: {
            en: 'members in the Knowii Community',
            fr: 'membres dans la communauté Knowii'
        },
        checked: '2026-12-20',
        confirmed: true
    },
    {
        // My plugins in the Obsidian community list.
        id: 'obsidian-plugins',
        value: SNAPSHOT.plugins.length,
        plus: false,
        label: {
            en: 'Obsidian plugins on the community site',
            fr: 'plugins Obsidian sur le site de la communauté'
        },
        checked: BUILD_DATE,
        confirmed: true,
        source: 'obsidian-community'
    },
    {
        // The count of the Books family of the catalog.
        id: 'books',
        value: itemCount('books'),
        plus: false,
        label: { en: 'books published', fr: 'livres publiés' },
        checked: BUILD_DATE,
        period: { from: 2019, to: 2026 },
        confirmed: true,
        source: 'catalog'
    },
    {
        // The `public_repos` of my GitHub account.
        id: 'github-repositories',
        value: SNAPSHOT.githubPublicRepos,
        plus: false,
        label: {
            en: 'public repositories on GitHub',
            fr: 'dépôts publics sur GitHub'
        },
        checked: BUILD_DATE,
        confirmed: true,
        source: 'github'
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
        // The public notes of notes.dsebastien.net: the sum of the indexes by note type of its `llms.txt`.
        id: 'public-notes',
        value: SNAPSHOT.publicNotes,
        plus: false,
        label: {
            en: 'public notes on notes.dsebastien.net',
            fr: 'notes publiques sur notes.dsebastien.net'
        },
        checked: BUILD_DATE,
        confirmed: true,
        rounded: roundedForms(SNAPSHOT.publicNotes),
        source: 'notes-website'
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

/** A number as a page shows it: its short form when the copy shows it rounded, in full with its plus sign otherwise. */
export function numberText(number: HandNumber, lang: Lang, plus = number.plus): string {
    return number.rounded?.short[lang] ?? formatNumber(number.value, lang, plus)
}

/** The rounded forms of a number that the copy shows rounded. */
export function roundedOf(id: NumberId): RoundedForms {
    const { rounded } = numberById(id)
    if (rounded === undefined) {
        throw new Error(`The number "${id}" has no rounded forms`)
    }
    return rounded
}

/**
 * The marks of the copy that the rounded counts fill, in each language:
 * `{publicNotes}` is the short form ("20K+", "20 000+"), `{publicNotesPlain}`
 * the plain form ("20,000", "20 000").
 */
export const NUMBER_MARKS: Readonly<Record<string, Text>> = {
    publicNotes: roundedOf('public-notes').short,
    publicNotesPlain: roundedOf('public-notes').plain
}
