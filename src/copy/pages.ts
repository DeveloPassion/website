// The title and the description of each page, in each language. The final
// copy comes later from `documentation/copy/`. Draft text of the mockups.

import type { Lang } from '../i18n/lang.ts'
import type { PageId } from '../i18n/routes.ts'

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
            'DeveloPassion is the company of Sébastien Dubois, an AI and knowledge management expert and a software architect. Feature me, sponsor my work, partner with me, or bring me into your organisation.',
        heading: 'Sébastien Dubois, AI and knowledge management'
    },
    'work-with-me': {
        title: 'Work with me',
        description: 'Three ways to work with me: feature me, sponsor me or make a deal, partner with me.',
        heading: 'Three ways to work with me'
    },
    'media-kit': {
        title: 'Media kit',
        description: 'My bios, my portrait, the logos and the topics I speak about.',
        heading: 'Media kit'
    },
    services: {
        title: 'Services',
        description:
            'AI adoption for organisations, PKM coaching, a fractional CTO slot and software work on request, in four fixed formats.',
        heading: 'What I do for organisations, and for people'
    },
    about: {
        title: 'About',
        description:
            "I'm Sébastien Dubois, an AI and knowledge management expert and a software architect from Belgium.",
        heading: 'About me'
    },
    'what-i-make': {
        title: 'What I make',
        description: 'Everything I make, on one page: products, free resources, courses, books, sites, plugins and more.',
        heading: 'Everything I make, on one page'
    },
    contact: {
        title: 'Contact',
        description: 'Write to me, or book a 60-minute call.',
        heading: 'Write to me, or book a call'
    },
    support: {
        title: 'Support',
        description: 'You bought something from me: where your files are, how to start, the community, or a person.',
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
        heading: 'Privacy policy'
    },
    accessibility: {
        title: 'Accessibility',
        description: 'The accessibility target of this site, and how to report a problem.',
        heading: 'Accessibility statement'
    },
    terms: {
        title: 'Terms',
        description: 'The terms and conditions of DeveloPassion. The binding text is in French.',
        heading: 'Terms and conditions'
    }
}

const fr: PagesCopy = {
    home: {
        title: 'Sébastien Dubois, IA et gestion des connaissances',
        description:
            "DeveloPassion est l'entreprise de Sébastien Dubois, expert en IA et en gestion des connaissances, et architecte logiciel. M'inviter, sponsoriser mon travail, collaborer, ou me faire intervenir dans votre organisation.",
        heading: 'Sébastien Dubois, IA et gestion des connaissances'
    },
    'work-with-me': {
        title: 'Travailler avec moi',
        description:
            "Trois façons de travailler avec moi : m'inviter, me sponsoriser ou proposer un partenariat, collaborer avec moi.",
        heading: 'Trois façons de travailler avec moi'
    },
    'media-kit': {
        title: 'Kit presse',
        description: 'Mes bios, mon portrait, les logos et les sujets dont je parle.',
        heading: 'Kit presse'
    },
    services: {
        title: 'Services',
        description:
            "Adoption de l'IA dans les organisations, coaching PKM, CTO à temps partagé et développement logiciel sur demande, en quatre formats fixes.",
        heading: 'Ce que je fais pour les organisations, et pour les personnes'
    },
    about: {
        title: 'À propos',
        description:
            'Je suis Sébastien Dubois, expert en IA et en gestion des connaissances, et architecte logiciel, en Belgique.',
        heading: 'À propos de moi'
    },
    'what-i-make': {
        title: 'Ce que je crée',
        description:
            'Tout ce que je crée, sur une seule page : produits, ressources gratuites, formations, livres, sites, plugins et plus.',
        heading: 'Tout ce que je crée, sur une seule page'
    },
    contact: {
        title: 'Contact',
        description: 'Écrivez-moi, ou réservez un appel de 60 minutes.',
        heading: 'Écrivez-moi, ou réservez un appel'
    },
    support: {
        title: 'Assistance',
        description:
            "Vous avez acheté quelque chose chez moi : où sont vos fichiers, par où commencer, la communauté, ou une personne.",
        heading: 'Vous avez acheté quelque chose chez moi. Voici où aller.'
    },
    legal: {
        title: 'Mentions légales',
        description: "Qui est l'entreprise : DeveloPassion SRL, son siège, ses numéros d'entreprise et de TVA.",
        heading: "Qui est l'entreprise"
    },
    privacy: {
        title: 'Politique de confidentialité',
        description: 'Ce que ce site et son formulaire de newsletter collectent, et pourquoi.',
        heading: 'Politique de confidentialité'
    },
    accessibility: {
        title: 'Accessibilité',
        description: "L'objectif d'accessibilité de ce site, et comment signaler un problème.",
        heading: "Déclaration d'accessibilité"
    },
    terms: {
        title: 'Conditions générales',
        description: 'Les conditions générales de DeveloPassion. Le texte qui fait foi est en français.',
        heading: 'Conditions générales'
    }
}

export const PAGES_COPY: Readonly<Record<Lang, PagesCopy>> = { en, fr }
