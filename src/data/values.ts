// "What I care about": the nine values, one line each (the About page). `home`
// is the shorter line of the three values that the home page shows, in this
// order. `{publicNotes}` ("20K+") and `{publicNotesPlain}` ("20 000") in a
// line are the rounded count of public notes (`NUMBER_MARKS` of
// `numbers.ts`): read a line through `valueLine()` and a home line through
// `valueHome()`, which fill them.

import type { Lang, Text } from '../i18n/lang.ts'
import { fillMarks } from '../lib/counts.ts'
import { NUMBER_MARKS } from './numbers.ts'

export interface Value {
    readonly id: string
    readonly title: Text
    readonly line: Text
    readonly home?: Text
}

export const VALUES: readonly Value[] = [
    {
        id: 'sharing',
        title: { en: 'Sharing what I learn', fr: "Partager ce que j'apprends" },
        line: {
            en: "I've made {publicNotes} of my notes public on notes.dsebastien.net, and my community plugins for Obsidian are open source.",
            fr: 'Plus de {publicNotesPlain} de mes notes sont publiques sur notes.dsebastien.net, et mes plugins de la communauté Obsidian sont open source.'
        },
        home: {
            en: "I've made {publicNotes} of my notes public.",
            fr: 'Plus de {publicNotesPlain} de mes notes sont publiques.'
        }
    },
    {
        id: 'learning',
        title: { en: 'Learning for life', fr: 'Apprendre toute sa vie' },
        line: {
            en: 'The PKM Library started as my own market research.',
            fr: 'La PKM Library est née de ma propre étude de marché.'
        }
    },
    {
        id: 'being-myself',
        title: { en: 'Being myself', fr: 'Être moi-même' },
        line: {
            en: 'What I share comes from my own notes and my own work.',
            fr: 'Ce que je partage sort de mes propres notes et de mon travail.'
        }
    },
    {
        id: 'honesty',
        title: {
            en: 'Honesty, integrity, trust and reliability',
            fr: 'Honnêteté, intégrité, confiance et fiabilité'
        },
        line: {
            en: 'I hold to them in all my interactions.',
            fr: 'Je les applique dans tous mes échanges.'
        }
    },
    {
        id: 'simplicity',
        title: { en: 'Simplicity first', fr: "La simplicité d'abord" },
        line: {
            en: 'I build simple habits and grow from there.',
            fr: 'Je pars d\'habitudes simples, puis je construis.'
        }
    },
    {
        id: 'systems',
        title: { en: 'Systems over willpower', fr: 'Des systèmes plutôt que de la volonté' },
        line: {
            en: 'The Obsidian Starter Kit is the system I use myself.',
            fr: "L'Obsidian Starter Kit est le système que j'utilise moi-même."
        },
        home: {
            en: 'The Obsidian Starter Kit is the system I use myself.',
            fr: "L'Obsidian Starter Kit est le système que j'utilise moi-même."
        }
    },
    {
        id: 'control',
        title: {
            en: 'Control over your own information',
            fr: 'Garder la maîtrise de ses informations'
        },
        line: {
            en: 'I built Knowii Voice AI as a privacy-focused app.',
            fr: "J'ai conçu Knowii Voice AI pour protéger la vie privée."
        },
        home: {
            en: 'I built Knowii Voice AI as a privacy-focused app.',
            fr: "J'ai conçu Knowii Voice AI pour respecter la vie privée."
        }
    },
    {
        id: 'determination',
        title: { en: 'Determination', fr: 'La détermination' },
        line: {
            en: 'Action trumps perfect planning, and each step counts.',
            fr: "Agir vaut mieux qu'un plan parfait, et chaque pas compte."
        }
    },
    {
        id: 'long-term',
        title: { en: 'Long-term thinking', fr: 'Penser à long terme' },
        line: {
            en: 'I want to build tools, content and communities that compound knowledge.',
            fr: 'Je veux bâtir des outils, des contenus et des communautés qui font fructifier le savoir.'
        }
    }
]

/** A text of a value with its number marks filled. */
function filled(text: string, lang: Lang): string {
    return fillMarks(text, lang, { counts: {}, values: NUMBER_MARKS })
}

/** The line of a value in a language, with its numbers filled. */
export function valueLine(value: Value, lang: Lang): string {
    return filled(value.line[lang], lang)
}

/** The short line of a value for the home page, with its numbers filled. */
export function valueHome(value: Value & { readonly home: Text }, lang: Lang): string {
    return filled(value.home[lang], lang)
}

/** The values of the home page, with their short line. */
export function homeValues(): readonly (Value & { readonly home: Text })[] {
    return VALUES.filter((value): value is Value & { readonly home: Text } => value.home !== undefined)
}
