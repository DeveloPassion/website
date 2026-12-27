// The services and their formats. Each service has one switch: a service
// whose switch is off shows nowhere (pages, Markdown files, llms.txt, /mcp,
// the command palette). No price anywhere.
//
// The texts of a service are the ones of the services page
// (`documentation/copy/services.*.md`). A page that words a service in
// another way holds its own text in its dictionary, keyed by the id of the
// service, so that a service whose switch is off drops out there too.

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

export type ServiceId = 'ai-adoption' | 'pkm-coaching' | 'fractional-cto' | 'software'

export interface Service {
    /** Also the anchor of the service on the services page, in both languages. */
    readonly id: ServiceId
    /** The switch: `false` hides the service everywhere. */
    readonly enabled: boolean
    /** The lead service shows first, in its own block. */
    readonly lead: boolean
    /** For whom: the tag of the service on the services page. */
    readonly audience: Text
    readonly name: Text
    /** One line, for the cards and the lists. */
    readonly short: Text
    /** A paragraph: the text of the service on the services page. */
    readonly summary: Text
    readonly points: readonly Text[]
    readonly formats: readonly FormatId[]
}

export const SERVICES: readonly Service[] = [
    {
        id: 'ai-adoption',
        enabled: true,
        lead: true,
        audience: { en: 'For organizations and schools', fr: 'Pour les organisations et les écoles' },
        name: { en: 'AI adoption for organizations', fr: "Adoption de l'IA dans les organisations" },
        short: {
            en: 'I help organizations adopt AI: the rules, the ways of working, the tools, and the internal knowledge that AI needs to give useful answers. The first step is a workshop or a training.',
            fr: "J'aide les organisations à adopter l'IA : les règles, les façons de travailler, les outils, et les connaissances internes sans lesquelles l'IA répond à côté. La première étape est un atelier ou une formation."
        },
        summary: {
            en: 'I help organizations adopt AI in a way that lasts: the rules, the ways of working, the tools, and the internal knowledge that AI needs to give useful answers. It starts with a workshop or a training, so your people see what AI can do in their own work.',
            fr: "J'aide les organisations à adopter l'IA de façon durable : les règles, les façons de travailler, les outils, et les connaissances internes sans lesquelles l'IA répond à côté. Tout commence par un atelier ou une formation, pour que vos équipes voient ce que l'IA peut faire dans leur propre travail."
        },
        points: [
            { en: 'AI governance', fr: "Gouvernance de l'IA" },
            {
                en: 'AI in the software development life cycle (AI SDLC)',
                fr: "L'IA dans le cycle de développement logiciel (AI SDLC)"
            },
            {
                en: 'Setting up an internal AI marketplace',
                fr: "Mise en place d'une marketplace IA interne"
            },
            {
                en: 'Help with GitHub Copilot Enterprise, Claude and Claude Code',
                fr: 'Accompagnement sur GitHub Copilot Enterprise, Claude et Claude Code'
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
            en: 'One to one, to build your own knowledge system.',
            fr: 'En tête-à-tête, pour construire votre propre système de connaissances.'
        },
        summary: {
            en: 'One-to-one sessions on your own knowledge management system: how you capture, organize and connect what you learn. By the hour.',
            fr: "Des séances en tête-à-tête sur votre propre système de gestion des connaissances : comment vous capturez, organisez et reliez ce que vous apprenez. À l'heure."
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
            en: 'Senior technical advice for your team, as a monthly advisory slot.',
            fr: "Un regard technique expérimenté pour votre équipe, sous la forme d'un créneau de conseil mensuel."
        },
        summary: {
            en: 'A senior technical voice for your team: architecture, security and the way the team works. As an advisory slot, by the month, with a fixed number of hours.',
            fr: "Une voix technique expérimentée pour votre équipe : l'architecture, la sécurité et la façon dont l'équipe travaille. Sous la forme d'un créneau de conseil, au mois, avec un nombre d'heures fixe."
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
export function enabledServices(services: readonly Service[] = SERVICES): readonly Service[] {
    return services.filter((service) => service.enabled)
}

/** The lead service, when its switch is on. */
export function leadService(services: readonly Service[] = SERVICES): Service | undefined {
    return enabledServices(services).find((service) => service.lead)
}

/** A service whose switch is on, or `undefined` when it is off. */
export function enabledService(id: ServiceId, services: readonly Service[] = SERVICES): Service | undefined {
    return enabledServices(services).find((service) => service.id === id)
}

/**
 * The links that prove the lead service, beside it on the services page: my
 * articles, and the id of the catalog item of the school workshop slides.
 */
export const LEAD_PROOF = {
    articles: 'https://www.dsebastien.net/blog/',
    slidesItem: 'atelier-ia-ecole'
} as const
