// The services and their formats. Each service has one switch: a service
// whose switch is off shows nowhere (pages, Markdown files, llms.txt, /mcp,
// the command palette). No price anywhere.

import type { Text } from '../i18n/lang.ts'

export type FormatId = 'workshop' | 'training' | 'advisory' | 'pkm-coaching'

export interface Format {
    readonly id: FormatId
    readonly name: Text
    /** How long or how often. */
    readonly how: Text
}

/** The four fixed formats. No open mission. */
export const FORMATS: readonly Format[] = [
    {
        id: 'workshop',
        name: { en: 'Workshop', fr: 'Atelier' },
        how: { en: 'half a day', fr: 'une demi-journée' }
    },
    {
        id: 'training',
        name: { en: 'Training', fr: 'Formation' },
        how: { en: 'one day or three days', fr: 'un jour ou trois jours' }
    },
    {
        id: 'advisory',
        name: { en: 'Advisory slot', fr: 'Créneau de conseil' },
        how: { en: 'by the month, fixed hours', fr: 'au mois, heures fixes' }
    },
    {
        id: 'pkm-coaching',
        name: { en: 'PKM coaching', fr: 'Coaching PKM' },
        how: { en: 'by the hour', fr: "à l'heure" }
    }
]

export interface Service {
    /** Also the anchor of the service on the services page, in both languages. */
    readonly id: string
    /** The switch: `false` hides the service everywhere. */
    readonly enabled: boolean
    /** The lead service shows first, in its own block. */
    readonly lead: boolean
    readonly audience: Text
    readonly name: Text
    /** One line, for the cards and the lists. */
    readonly short: Text
    /** A paragraph, for the block of the lead service. */
    readonly summary: Text
    readonly points: readonly Text[]
    readonly formats: readonly FormatId[]
}

export const SERVICES: readonly Service[] = [
    {
        id: 'ai-adoption',
        enabled: true,
        lead: true,
        audience: { en: 'For organisations', fr: 'Pour les organisations' },
        name: { en: 'AI adoption for organisations', fr: "Adoption de l'IA dans les organisations" },
        short: {
            en: 'AI governance, AI in the software life cycle, an internal AI marketplace, and help with the tools.',
            fr: "Gouvernance de l'IA, l'IA dans le cycle de vie du logiciel, une marketplace IA interne, et de l'aide avec les outils."
        },
        summary: {
            en: 'I help organisations adopt AI in a way that lasts: the rules, the ways of working and the tools. It starts with a workshop or a training.',
            fr: "J'aide les organisations à adopter l'IA de façon durable : les règles, les façons de travailler et les outils. Tout commence par un atelier ou une formation."
        },
        points: [
            { en: 'AI governance', fr: "Gouvernance de l'IA" },
            {
                en: 'AI in the software development life cycle',
                fr: "L'IA dans le cycle de développement logiciel"
            },
            {
                en: 'Setup of an internal AI marketplace',
                fr: "Mise en place d'une marketplace IA interne"
            },
            {
                en: 'GitHub Copilot Enterprise, Claude and Claude Code',
                fr: 'GitHub Copilot Enterprise, Claude et Claude Code'
            }
        ],
        formats: ['workshop', 'training', 'advisory']
    },
    {
        id: 'pkm-coaching',
        enabled: true,
        lead: false,
        audience: { en: 'For people', fr: 'Pour les personnes' },
        name: { en: 'PKM coaching', fr: 'Coaching PKM' },
        short: {
            en: 'One to one, on your own knowledge system.',
            fr: 'En tête-à-tête, sur votre propre système de connaissances.'
        },
        summary: {
            en: 'One to one, on your own knowledge management system: how you capture, organize and connect what you learn. By the hour.',
            fr: "En tête-à-tête, sur votre propre système de gestion des connaissances : comment vous capturez, organisez et reliez ce que vous apprenez. À l'heure."
        },
        points: [],
        formats: ['pkm-coaching']
    },
    {
        id: 'fractional-cto',
        enabled: true,
        lead: false,
        audience: { en: 'For teams', fr: 'Pour les équipes' },
        name: { en: 'Fractional CTO', fr: 'CTO à temps partagé' },
        short: {
            en: 'A senior technical voice for your team, as a monthly advisory slot.',
            fr: "Une voix technique expérimentée pour votre équipe, sous la forme d'un créneau de conseil mensuel."
        },
        summary: {
            en: 'A senior technical voice for your team, on architecture, security and the way the team works. As an advisory slot: by the month, with a fixed number of hours.',
            fr: "Une voix technique expérimentée pour votre équipe, sur l'architecture, la sécurité et la façon de travailler de l'équipe. Sous la forme d'un créneau de conseil : au mois, avec un nombre d'heures fixe."
        },
        points: [],
        formats: ['advisory']
    },
    {
        id: 'software',
        enabled: true,
        lead: false,
        audience: { en: 'On request', fr: 'Sur demande' },
        name: {
            en: 'Software architecture and development',
            fr: 'Architecture et développement logiciel'
        },
        short: { en: 'On request.', fr: 'Sur demande.' },
        summary: { en: 'On request.', fr: 'Sur demande.' },
        points: [],
        formats: []
    }
]

/** The services whose switch is on. Every reader of the services goes through this function. */
export function enabledServices(): readonly Service[] {
    return SERVICES.filter((service) => service.enabled)
}

/** The lead service, when its switch is on. */
export function leadService(): Service | undefined {
    return enabledServices().find((service) => service.lead)
}
