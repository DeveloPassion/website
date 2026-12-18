// "What I care about": the nine values, one line each. `home` is the shorter
// line of the three values that the home page shows, in this order.

import type { Text } from '../i18n/lang.ts'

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
            en: 'About 20K of my notes are public on notes.dsebastien.net, and my community plugins for Obsidian are open source.',
            fr: 'Environ 20 000 de mes notes sont publiques sur notes.dsebastien.net, et mes plugins Obsidian de la communauté sont open source.'
        },
        home: {
            en: 'About 20,000 of my notes are public.',
            fr: 'Environ 20 000 de mes notes sont publiques.'
        }
    },
    {
        id: 'learning',
        title: { en: 'Learning for life', fr: 'Apprendre toute sa vie' },
        line: {
            en: 'The PKM Library started as my own market research.',
            fr: 'La PKM Library a commencé comme ma propre étude de marché.'
        }
    },
    {
        id: 'being-myself',
        title: { en: 'Being myself', fr: 'Être moi-même' },
        line: {
            en: 'What I share comes from my own notes and my own work.',
            fr: 'Ce que je partage vient de mes propres notes et de mon propre travail.'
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
            fr: "J'y tiens dans tous mes échanges."
        }
    },
    {
        id: 'simplicity',
        title: { en: 'Simplicity first', fr: "La simplicité d'abord" },
        line: {
            en: 'I build simple habits and grow from there.',
            fr: 'Je construis des habitudes simples et je grandis à partir de là.'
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
            fr: "J'ai conçu Knowii Voice AI comme une application respectueuse de la vie privée."
        },
        home: {
            en: 'I built Knowii Voice AI as a privacy-focused app.',
            fr: "J'ai conçu Knowii Voice AI comme une application respectueuse de la vie privée."
        }
    },
    {
        id: 'determination',
        title: { en: 'Determination', fr: 'Détermination' },
        line: {
            en: 'Action trumps perfect planning, and each step counts.',
            fr: "L'action l'emporte sur le plan parfait, et chaque pas compte."
        }
    },
    {
        id: 'long-term',
        title: { en: 'Long-term thinking', fr: 'Penser à long terme' },
        line: {
            en: 'I want to build tools, content and communities that compound knowledge.',
            fr: 'Je veux construire des outils, des contenus et des communautés qui font fructifier la connaissance.'
        }
    }
]

/** The values of the home page, with their short line. */
export function homeValues(): readonly (Value & { readonly home: Text })[] {
    return VALUES.filter((value): value is Value & { readonly home: Text } => value.home !== undefined)
}
