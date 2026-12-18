// What I speak about, the three doors of "Work with me", my audiences and the
// kinds of deal I accept. `confirmed: false` marks a line that the owner has
// not confirmed yet (design decisions of 2026-12-18): the line still shows.

import type { Text } from '../i18n/lang.ts'
import type { AnchorId } from '../i18n/routes.ts'

export const TOPICS: readonly Text[] = [
    {
        en: 'AI on top of your own notes: why context beats prompts',
        fr: "L'IA branchée sur ses propres notes, et pourquoi le contexte compte plus que le prompt"
    },
    {
        en: 'AI agents, skills and automations that run parts of your work',
        fr: "Les agents, les skills et les automatisations d'IA qui prennent en charge une partie du travail"
    },
    {
        en: 'Owning your data when you use AI: local-first, no lock-in',
        fr: "Garder la maîtrise de ses données avec l'IA (local-first, sans dépendance à un outil)"
    },
    {
        en: 'Personal knowledge management: capture, organize and connect what you learn',
        fr: "La gestion des connaissances personnelles (PKM) pour capturer, organiser et relier ce qu'on apprend"
    },
    {
        en: 'Obsidian, from the basics to advanced workflows',
        fr: 'Obsidian, des bases aux usages avancés'
    },
    { en: 'Writing as a thinking tool', fr: "L'écriture comme outil de réflexion" },
    {
        en: 'Knowledge sharing, documentation and systems thinking at work',
        fr: 'Le partage des connaissances, la documentation et la pensée systémique au travail'
    },
    {
        en: 'Zen productivity: clarity and focus with simple systems, without burnout',
        fr: "La productivité zen, pour gagner en clarté et en concentration avec des systèmes simples, sans s'épuiser"
    }
]

export interface Door {
    readonly id: AnchorId
    readonly title: Text
    readonly text: Text
    /** The label of the link to the section. */
    readonly more: Text
}

/** The three doors: each one leads to its section of "Work with me". */
export const DOORS: readonly Door[] = [
    {
        id: 'feature-me',
        title: { en: 'Feature me', fr: "M'inviter" },
        text: {
            en: 'A podcast, an interview, an article or an event. My topics, my bios and my photo are ready in the media kit.',
            fr: 'Un podcast, une interview, un article ou un événement. Mes sujets, mes bios et ma photo vous attendent dans le kit presse.'
        },
        more: { en: 'Topics and media kit', fr: 'Sujets et kit presse' }
    },
    {
        id: 'sponsor-or-deal',
        title: {
            en: 'Sponsor me or make a deal',
            fr: 'Me sponsoriser ou proposer un partenariat'
        },
        text: {
            en: 'Put your offer in front of my readers and the Knowii members, or give them a deal, like a discount for paid members.',
            fr: 'Présentez votre offre à mes lecteurs et aux membres de Knowii, ou réservez-leur un avantage, comme une réduction pour les membres payants.'
        },
        more: { en: 'Audiences and deals', fr: 'Audiences et partenariats' }
    },
    {
        id: 'partner',
        title: { en: 'Partner with me', fr: 'Collaborer avec moi' },
        text: {
            en: 'Join my affiliate program, or build something with me: I work with other creators and with tool makers.',
            fr: "Rejoignez mon programme d'affiliation, ou montons un projet ensemble : je travaille avec d'autres créateurs et avec des éditeurs d'outils."
        },
        more: { en: 'Ways to partner', fr: 'Façons de collaborer' }
    }
]

/** Who my audiences are. */
export const AUDIENCE: Text = {
    en: 'My readers care about knowledge management, Obsidian, AI and knowledge work.',
    fr: "Mes lecteurs s'intéressent à la gestion des connaissances, à Obsidian, à l'IA et au travail intellectuel."
}

export interface Line {
    readonly text: Text
    readonly confirmed: boolean
}

/** The formats under "Feature me". */
export const FEATURE_FORMATS: readonly Line[] = [
    { text: { en: 'Podcast', fr: 'Podcast' }, confirmed: false },
    { text: { en: 'Interview', fr: 'Interview' }, confirmed: false },
    { text: { en: 'Guest article', fr: 'Article invité' }, confirmed: false },
    { text: { en: 'Talk', fr: 'Conférence' }, confirmed: false },
    { text: { en: 'Workshop', fr: 'Atelier' }, confirmed: false },
    { text: { en: 'In English or in French', fr: 'En anglais ou en français' }, confirmed: false }
]

/** The kinds of deal I accept. No price list. */
export const DEALS: readonly Line[] = [
    {
        text: {
            en: 'A discount or a perk for the paid Knowii members, in exchange for something',
            fr: "Une réduction ou un avantage pour les membres payants de Knowii, en échange d'une contrepartie"
        },
        confirmed: false
    },
    {
        text: {
            en: 'A sponsored slot in my newsletter',
            fr: 'Un emplacement sponsorisé dans ma newsletter'
        },
        confirmed: false
    },
    {
        text: {
            en: 'Support for my open source work, through GitHub Sponsors',
            fr: 'Un soutien à mon travail open source, via GitHub Sponsors'
        },
        confirmed: false
    }
]

/** The affiliate program: one link, to its page on dsebastien.net. */
export const AFFILIATE_PROGRAM = {
    name: 'Knowii Affiliate Program',
    href: 'https://www.dsebastien.net/knowii-affiliate-program/'
} as const

/**
 * The public notes of notes.dsebastien.net, for "Who you reach" on the Work
 * with me page. The copy says that the number is computed at each build: a
 * later step reads it from the notes website. Until then, this is the value
 * of the copy (20K).
 */
export const PUBLIC_NOTES = {
    value: 20_000,
    href: 'https://notes.dsebastien.net'
} as const
