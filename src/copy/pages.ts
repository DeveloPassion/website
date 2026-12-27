// The title and the description of each page, in each language. The final
// copy comes later from `documentation/copy/`. Draft text of the mockups.

import type { Lang } from '../i18n/lang.ts'
import type { PageId } from '../i18n/routes.ts'
import { fillCopy } from './data-marks.ts'

export interface PageMeta {
    /** The title of the page, before " | DeveloPassion". */
    readonly title: string
    readonly description: string
    /** The h1 of a placeholder page. */
    readonly heading: string
}

export type PagesCopy = Readonly<Record<PageId, PageMeta>>

const en: PagesCopy = {
    home: {
        title: 'Sébastien Dubois, AI and knowledge management',
        description:
            "I'm Sébastien Dubois, an AI expert, knowledge management expert and software architect. DeveloPassion is my company. Work with me, or see what I make.",
        heading: 'Sébastien Dubois, AI and knowledge management'
    },
    'work-with-me': {
        title: 'Work with me',
        description:
            'Feature me, sponsor me or make a deal, or partner with me. What I say yes to, and how to reach me.',
        heading: '{doorCount} ways to work with me'
    },
    'media-kit': {
        title: 'Media kit',
        description:
            'The bios, the portrait, the logos and the topics of Sébastien Dubois, in English and in French, ready to download.',
        heading: 'Media kit'
    },
    services: {
        title: 'Services',
        description:
            'AI adoption for organizations, with workshops and trainings as the first step. Also PKM coaching, a fractional CTO slot, and software work on request. {formatCount} fixed formats.',
        heading: 'How I help organizations and people'
    },
    about: {
        title: 'About',
        description:
            "I'm Sébastien Dubois, an AI expert, knowledge management expert and software architect from Belgium.",
        heading: 'About me'
    },
    'what-i-make': {
        title: 'What I make',
        description:
            'Everything I make, on one page: products, free resources, courses, books, sites, the newsletter, the Knowii Community, Obsidian plugins and open source.',
        heading: 'Everything I make, on one page'
    },
    testimonials: {
        title: 'Testimonials',
        description:
            'What people say about the Obsidian Starter Kit, the Knowledge Worker Kit, the Knowii Community and my other products, in their own words.',
        heading: 'What people say about what I make'
    },
    contact: {
        title: 'Contact',
        description: 'Write to me at {contactEmail}, or book a {bookingMinutes}-minute call.',
        heading: 'Write to me, or book a call'
    },
    support: {
        title: 'Support',
        description:
            'Bought something from me? Find your files, your first steps, the Knowii Community, or write to me.',
        heading: 'You bought something from me. Here is where to go.'
    },
    legal: {
        title: 'Legal',
        description: 'Who the company is: DeveloPassion SRL, its office, its company and VAT numbers.',
        heading: 'Who the company is'
    },
    privacy: {
        title: 'Privacy policy',
        description: 'What this site and its newsletter form collect, and why.',
        heading: 'What this site collects, and why'
    },
    accessibility: {
        title: 'Accessibility statement',
        description: 'The accessibility target of this site, and how to report a problem.',
        heading: 'This site must work for everyone'
    },
    terms: {
        title: 'Terms and conditions',
        description: 'The terms and conditions of DeveloPassion. The binding text is in French.',
        heading: 'Terms and conditions'
    }
}

const fr: PagesCopy = {
    home: {
        title: 'Sébastien Dubois, IA et gestion des connaissances',
        description:
            'Je suis Sébastien Dubois, expert en IA, expert en gestion des connaissances et architecte logiciel. DeveloPassion est mon entreprise. Travaillez avec moi, ou découvrez ce que je crée.',
        heading: 'Sébastien Dubois, IA et gestion des connaissances'
    },
    'work-with-me': {
        title: 'Travailler avec moi',
        description:
            "M'inviter, me sponsoriser ou proposer un partenariat, ou collaborer avec moi. Ce que j'accepte, et comment me joindre.",
        heading: '{doorCount} façons de travailler avec moi'
    },
    'media-kit': {
        title: 'Kit presse',
        description:
            'Les bios, le portrait, les logos et les sujets de Sébastien Dubois, en français et en anglais, prêts à télécharger.',
        heading: 'Kit presse'
    },
    services: {
        title: 'Services',
        description:
            "L'adoption de l'IA dans les organisations, avec un atelier ou une formation pour commencer. Aussi du coaching PKM, un créneau de CTO à temps partagé et du travail logiciel sur demande. {formatCount} formats fixes.",
        heading: "J'aide les organisations, et les personnes"
    },
    about: {
        title: 'À propos',
        description:
            'Je suis Sébastien Dubois, expert en IA, expert en gestion des connaissances et architecte logiciel, en Belgique.',
        heading: 'À propos de moi'
    },
    'what-i-make': {
        title: 'Ce que je crée',
        description:
            'Tout ce que je crée, sur une seule page\u202F: produits, ressources gratuites, cours, livres, sites, newsletter, la Knowii Community, plugins Obsidian et open source.',
        heading: 'Tout ce que je crée, sur une seule page'
    },
    testimonials: {
        title: 'Témoignages',
        description:
            "Ce que les gens disent de l'Obsidian Starter Kit, du Knowledge Worker Kit, de la Knowii Community et de mes autres produits. Citations en anglais.",
        heading: 'Ce que les gens disent de ce que je crée'
    },
    contact: {
        title: 'Contact',
        description: 'Écrivez-moi à {contactEmail}, ou réservez un appel de {bookingMinutes} minutes.',
        heading: 'Écrivez-moi, ou réservez un appel'
    },
    support: {
        title: 'Assistance',
        description:
            'Vous avez acheté un de mes produits ? Retrouvez vos fichiers, vos premiers pas, la Knowii Community, ou écrivez-moi.',
        heading: 'Vous êtes client. Voici où aller.'
    },
    legal: {
        title: 'Mentions légales',
        description: "Qui est l'entreprise\u202F: DeveloPassion SRL, son siège, ses numéros d'entreprise et de TVA.",
        heading: "L'identité de l'entreprise"
    },
    privacy: {
        title: 'Politique de confidentialité',
        description: 'Ce que ce site et son formulaire de newsletter collectent, et pourquoi.',
        heading: 'Ce que ce site collecte, et pourquoi'
    },
    accessibility: {
        title: "Déclaration d'accessibilité",
        description: "L'objectif d'accessibilité de ce site, et comment signaler un problème.",
        heading: 'Ce site doit fonctionner pour tout le monde'
    },
    terms: {
        title: 'Conditions générales',
        description: 'Les conditions générales de DeveloPassion. Le texte qui fait foi est en français.',
        heading: 'Conditions générales'
    }
}

export const PAGES_COPY: Readonly<Record<Lang, PagesCopy>> = fillCopy({ en, fr })
