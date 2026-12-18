// The copy of the What I make page, in each language
// (`documentation/copy/what-i-make.*.md`). Family names, item names, lines,
// links and numbers come from `src/data/catalog.ts` and `src/data/numbers.ts`.
// `{name}` marks a value that the page puts in.

import type { Lang } from '../i18n/lang.ts'
import { fillCopy } from './data-marks.ts'

const en = {
    head: {
        eyebrow: 'What I make',
        title: 'Everything I make, on one page',
        lead: '{familyCount} families. Each thing gets one line that says what it is, and a link to where it lives.'
    },
    nav: {
        label: 'Families'
    },
    families: {
        products: {
            count: 'products in my store',
            intro: 'What I sell, for people who want a knowledge system that works, with AI built in. Knowii is my product family, and the {community} is at its center.',
            link: 'Open the store'
        },
        'free-resources': {
            count: 'free resources',
            intro: 'Guides, checklists and tools I give away, for anyone who starts with Obsidian, knowledge management or AI.',
            link: 'All free resources on dsebastien.net'
        },
        courses: {
            count: 'courses and workshops',
            intro: 'Video courses and workshop recordings, for people who want to learn Obsidian, knowledge management or AI step by step.'
        },
        books: {
            count: 'books published',
            intro: 'For developers, and for people who use Obsidian.',
            link: 'My books on dsebastien.net'
        },
        sites: {
            count: 'sites',
            intro: 'Where my work lives on the web. Most of it is free to read.'
        },
        newsletter: {
            count: 'readers by email',
            intro: "I write about knowledge management, knowledge work, AI and personal organization. It's free.",
            audioVideo: 'Audio and video'
        },
        community: {
            count: 'members',
            intro: 'For knowledge workers and creators who want to learn with other people.'
        },
        plugins: {
            count: 'on the Obsidian community site',
            intro: 'Free and open source plugins for Obsidian users. I built more, closed source, for myself and my customers.',
            link: 'My profile on the Obsidian community site'
        },
        'open-source': {
            count: 'public repositories on GitHub',
            intro: 'A selection of my public projects, for developers and for people who work with AI agents.',
            sponsor: 'Sponsor my open source work',
            profile: 'My GitHub profile',
            repositories: 'All my repositories',
            developassion: 'DeveloPassion on GitHub',
            knowiiOss: 'knowii-oss on GitHub'
        }
    },
    /** The links of an item to its parts: the two volumes of Dev Concepts. */
    parts: '{first} and {second}.',
    /** The number under the line of a site, with its date. */
    asof: {
        'public-notes': '{publicNotes} notes · {date}',
        concepts: '{n} concepts · {date}'
    },
    cta: {
        text: 'Want to feature, sponsor or build on one of these?',
        primary: 'Work with me',
        secondary: 'Write to me'
    }
}

export type WhatIMakeCopy = typeof en

const fr: WhatIMakeCopy = {
    head: {
        eyebrow: 'Ce que je crée',
        title: 'Tout ce que je crée, sur une seule page',
        lead: "{familyCount} familles. Chaque élément a une ligne qui dit ce qu'il est, et un lien vers l'endroit où il se trouve. La plupart sont en anglais."
    },
    nav: {
        label: 'Familles'
    },
    families: {
        products: {
            count: 'produits dans ma boutique',
            intro: "Ce que je vends, pour ceux qui veulent un système de connaissances qui fonctionne, avec l'IA intégrée. Knowii est ma famille de produits, et la {community} est au centre.",
            link: 'Ouvrir la boutique'
        },
        'free-resources': {
            count: 'ressources gratuites',
            intro: "Des guides, des checklists et des outils que je donne, pour tous ceux qui débutent avec Obsidian, la gestion des connaissances ou l'IA.",
            link: 'Toutes les ressources gratuites sur dsebastien.net'
        },
        courses: {
            count: 'cours et ateliers',
            intro: "Des cours vidéo et des enregistrements d'ateliers, pour apprendre Obsidian, la gestion des connaissances ou l'IA pas à pas."
        },
        books: {
            count: 'livres publiés',
            intro: 'Pour les développeurs, et pour ceux qui utilisent Obsidian.',
            link: 'Mes livres sur dsebastien.net'
        },
        sites: {
            count: 'sites',
            intro: "Là où mon travail vit sur le web. L'essentiel se lit gratuitement."
        },
        newsletter: {
            count: 'lecteurs par e-mail',
            intro: "J'y écris sur la gestion des connaissances, le travail intellectuel, l'IA et l'organisation personnelle. En anglais, et gratuitement.",
            audioVideo: 'Audio et vidéo'
        },
        community: {
            count: 'membres',
            intro: "Pour les travailleurs du savoir et les créateurs qui veulent apprendre avec d'autres."
        },
        plugins: {
            count: 'sur le site de la communauté Obsidian',
            intro: "Des plugins gratuits et open source pour les utilisateurs d'Obsidian. J'en ai construit d'autres, en code fermé, pour moi-même et pour mes clients.",
            link: 'Mon profil sur le site de la communauté Obsidian'
        },
        'open-source': {
            count: 'dépôts publics sur GitHub',
            intro: "Une sélection de mes projets publics, pour les développeurs et pour ceux qui travaillent avec des agents d'IA.",
            sponsor: 'Soutenir mon travail open source',
            profile: 'Mon profil GitHub',
            repositories: 'Tous mes dépôts',
            developassion: 'DeveloPassion sur GitHub',
            knowiiOss: 'knowii-oss sur GitHub'
        }
    },
    parts: '{first} et {second}.',
    asof: {
        'public-notes': '{publicNotes} notes · {date}',
        concepts: '{n} concepts · {date}'
    },
    cta: {
        text: "Vous voulez m'inviter, sponsoriser ou construire sur l'un de ces projets\u202F?",
        primary: 'Travailler avec moi',
        secondary: 'Écrivez-moi'
    }
}

export const WHAT_I_MAKE_COPY: Readonly<Record<Lang, WhatIMakeCopy>> = fillCopy({ en, fr })
