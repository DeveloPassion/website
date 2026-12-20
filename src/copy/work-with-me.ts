// The copy of the Work with me page, in each language: the final text of
// `documentation/copy/work-with-me.*.md`. The topics, the formats, the deals,
// the audience and the affiliate program come from `topics`; the numbers
// from `numbers`; the address and the booking link from `contact`.
// `{name}` marks a value that the page puts in.

import type { Lang } from '../i18n/lang.ts'
import { fillCopy } from './data-marks.ts'

const en = {
    head: {
        eyebrow: 'Work with me',
        title: '{doorCount} ways to work with me',
        lead: 'You know my work and you have a proposal. Here is what I say yes to, and how to reach me.',
        jumpLabel: 'On this page'
    },
    feature: {
        number: '01',
        title: 'Feature me',
        audience: 'For podcast hosts, journalists and event organizers.',
        topicsTitle: 'Topics I speak about',
        formatsTitle: 'Formats',
        mediaKit: {
            title: 'Media kit',
            text: 'My short and long bios, my portrait and the logos, in English and in French. Take what you need without waiting for my reply.',
            link: 'Open the media kit'
        },
        cta: {
            text: 'Want to feature me?',
            email: 'Write to me',
            book: 'Book a call'
        }
    },
    sponsor: {
        number: '02',
        title: 'Sponsor me or make a deal',
        audience: 'For companies and makers with something useful for my readers and members.',
        reachTitle: 'Who you reach',
        stats: {
            newsletter: 'newsletter readers, by email and on LinkedIn, Medium, Substack and more',
            members: 'Knowii Community members',
            notesValue: '{publicNotes}',
            notes: 'public notes on notes.dsebastien.net',
            notesDate: 'computed at each build'
        },
        dealsTitle: 'Deals I accept',
        note: "No price list here. Tell me what you have in mind, and I'll tell you what fits.",
        cta: {
            text: 'Have a deal in mind?',
            email: 'Write to me',
            book: 'Book a call'
        }
    },
    partner: {
        number: '03',
        title: 'Partner with me',
        audience: 'For creators, tool makers and affiliates.',
        affiliate: {
            text: 'Earn a commission on each sale you bring to the Knowii products. On a membership, you earn it on every payment.',
            link: 'Read about the program on dsebastien.net'
        },
        joint: {
            title: 'Joint work',
            text: 'A workshop, a guide or a tool, built together. I work with other creators and with tool makers.'
        },
        disclosure:
            'Disclosure: some links on my sites are affiliate links. When you buy through one of them, I can earn a commission, at no extra cost to you.',
        cta: {
            text: 'Want to build something together?',
            email: 'Write to me',
            book: 'Book a call'
        }
    },
    servicesCard: {
        tag: 'For organizations',
        title: 'Looking for a service?',
        text: 'AI adoption for organizations, PKM coaching and a fractional CTO slot are on the Services page.',
        link: 'See the services'
    }
}

export type WorkWithMeCopy = typeof en

const fr: WorkWithMeCopy = {
    head: {
        eyebrow: 'Travailler avec moi',
        title: '{doorCount} façons de travailler avec moi',
        lead: "Vous connaissez mon travail et vous avez une proposition. Voici ce que j'accepte, et comment me joindre.",
        jumpLabel: 'Sur cette page'
    },
    feature: {
        number: '01',
        title: "M'inviter",
        audience: "Pour les animateurs de podcast, les journalistes et les organisateurs d'événements.",
        topicsTitle: 'Les sujets dont je parle',
        formatsTitle: 'Formats',
        mediaKit: {
            title: 'Kit presse',
            text: 'Ma bio courte et ma bio longue, mon portrait et les logos, en anglais et en français. Servez-vous sans attendre ma réponse.',
            link: 'Ouvrir le kit presse'
        },
        cta: {
            text: "Vous voulez m'inviter ?",
            email: 'Écrivez-moi',
            book: 'Réserver un appel'
        }
    },
    sponsor: {
        number: '02',
        title: 'Me sponsoriser ou proposer un partenariat',
        audience: "Pour les entreprises et les créateurs qui ont quelque chose d'utile pour mes lecteurs et mes membres.",
        reachTitle: 'Le public que vous touchez',
        stats: {
            newsletter: 'lecteurs de ma newsletter, par e-mail et sur LinkedIn, Medium, Substack et ailleurs',
            members: 'membres dans la communauté Knowii',
            notesValue: '{publicNotes}',
            notes: 'notes publiques sur notes.dsebastien.net',
            notesDate: 'recalculé à chaque mise à jour du site'
        },
        dealsTitle: "Les partenariats que j'accepte",
        note: 'Pas de grille tarifaire ici. Dites-moi ce que vous avez en tête, et je vous dirai ce qui convient.',
        cta: {
            text: 'Une idée de partenariat ?',
            email: 'Écrivez-moi',
            book: 'Réserver un appel'
        }
    },
    partner: {
        number: '03',
        title: 'Collaborer avec moi',
        audience: 'Pour les créateurs, les éditeurs d\'outils et les affiliés.',
        affiliate: {
            text: 'Touchez une commission sur chaque vente que vous apportez aux produits Knowii. Pour un abonnement, elle porte sur chaque paiement.',
            link: 'Découvrir le programme sur dsebastien.net (en anglais)'
        },
        joint: {
            title: 'Projets communs',
            text: "Un atelier, un guide ou un outil, construit à deux. Je travaille avec d'autres créateurs et avec des éditeurs d'outils."
        },
        disclosure:
            'Transparence : certains liens de mes sites sont des liens d\'affiliation. Si vous achetez via l\'un d\'eux, je peux toucher une commission, sans surcoût pour vous.',
        cta: {
            text: 'Envie de construire quelque chose ensemble ?',
            email: 'Écrivez-moi',
            book: 'Réserver un appel'
        }
    },
    servicesCard: {
        tag: 'Pour les organisations',
        title: 'Vous cherchez un service ?',
        text: "L'adoption de l'IA dans les organisations, le coaching PKM et un créneau de CTO à temps partagé sont sur la page Services.",
        link: 'Voir les services'
    }
}

export const WORK_WITH_ME_COPY: Readonly<Record<Lang, WorkWithMeCopy>> = fillCopy({ en, fr })
