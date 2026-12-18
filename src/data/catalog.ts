// The catalog: what I make, in nine families, with one link for each item.
// Each item shows one time, in its best family. The lines are the final copy
// of `documentation/copy/what-i-make.*.md`.
//
// Rules of the site map (section 3.6):
// 1. An item on hold (live, not maintained) shows a name, one line and a link:
//    no number and no word about rhythm.
// 2. An item that is not live or not public is not in this file.
// 3. Each line has an English and a French version. A line with no French
//    version shows the English line, marked as English, and the build prints
//    a warning (`src/data/check.ts`). This is the one place where a language
//    may be missing.
// 4. The products and the plugins come from their sources (the store feed,
//    the Obsidian community list) in a later step; until then they are listed
//    here as in the approved mockups. The id of an item is its id in the store
//    feed when it has one (the plugins: their repository name), otherwise a
//    short id.
// 5. A store item that the page does not show as a line (`shown: false`)
//    stays here with its line: the command palette, the Markdown form and
//    `/mcp` read the whole catalog.

import type { PartialText, Text } from '../i18n/lang.ts'
import type { NumberId } from './numbers.ts'

export type FamilyId =
    | 'products'
    | 'free-resources'
    | 'courses'
    | 'books'
    | 'sites'
    | 'newsletter'
    | 'community'
    | 'plugins'
    | 'open-source'

export interface Family {
    /** Also the anchor of the family on the catalog page, in both languages. */
    readonly id: FamilyId
    readonly name: Text
    /** The line of the tile of the home page. */
    readonly blurb: Text
    /** Where the number of the family comes from: its items, or a hand number with its date. */
    readonly count: { readonly from: 'items' } | { readonly from: 'number'; readonly id: NumberId }
}

export const FAMILIES: readonly Family[] = [
    {
        id: 'products',
        name: { en: 'Products', fr: 'Produits' },
        blurb: {
            en: 'The Knowii membership, the Obsidian Starter Kit, Knowii Voice AI and more.',
            fr: "L'abonnement Knowii, l'Obsidian Starter Kit, Knowii Voice AI et d'autres."
        },
        count: { from: 'items' }
    },
    {
        id: 'free-resources',
        name: { en: 'Free resources', fr: 'Ressources gratuites' },
        blurb: {
            en: 'Guides, checklists, the PKM Library and free AI skills.',
            fr: 'Des guides, des checklists, la PKM Library et des skills IA gratuits.'
        },
        count: { from: 'items' }
    },
    {
        id: 'courses',
        name: { en: 'Courses', fr: 'Cours' },
        blurb: {
            en: 'Video courses and workshop recordings.',
            fr: "Des cours vidéo et des enregistrements d'ateliers."
        },
        count: { from: 'items' }
    },
    {
        id: 'books',
        name: { en: 'Books', fr: 'Livres' },
        blurb: {
            en: 'From TypeScript to The Obsidian Search Handbook.',
            fr: 'De TypeScript à The Obsidian Search Handbook.'
        },
        count: { from: 'items' }
    },
    {
        id: 'sites',
        name: { en: 'Sites', fr: 'Sites' },
        blurb: {
            en: 'My notes, concepts and tools websites, and the store.',
            fr: "Mes sites de notes, de concepts et d'outils, et la boutique."
        },
        count: { from: 'items' }
    },
    {
        id: 'newsletter',
        name: { en: 'Newsletter', fr: 'Newsletter' },
        blurb: {
            en: 'Knowledge management, AI and knowledge work.',
            fr: 'Gestion des connaissances, IA et travail intellectuel.'
        },
        count: { from: 'number', id: 'newsletter-readers' }
    },
    {
        id: 'community',
        name: { en: 'Community', fr: 'Communauté' },
        blurb: { en: 'The Knowii Community.', fr: 'La Knowii Community.' },
        count: { from: 'number', id: 'knowii-members' }
    },
    {
        id: 'plugins',
        name: { en: 'Plugins', fr: 'Plugins' },
        blurb: {
            en: 'My Obsidian plugins on the community site.',
            fr: 'Mes plugins Obsidian sur le site de la communauté.'
        },
        count: { from: 'number', id: 'obsidian-plugins' }
    },
    {
        id: 'open-source',
        name: { en: 'Open source', fr: 'Open source' },
        blurb: { en: 'My public projects on GitHub.', fr: 'Mes projets publics sur GitHub.' },
        count: { from: 'number', id: 'github-repositories' }
    }
]

export interface Item {
    readonly id: string
    readonly family: FamilyId
    readonly name: string
    readonly href: string
    readonly line: PartialText
    readonly status: 'live' | 'on-hold'
    /** `false` for a store item that the catalog page does not show as a line. Default `true`. */
    readonly shown?: false
    /** The language of the item itself, when it is not English (marked on both language versions). */
    readonly lang?: 'fr'
    /** How many things the item counts for in its family (two volumes in one item). Default 1. */
    readonly units?: number
    /** A sub-list of the family. */
    readonly group?: 'audio-video'
    /** Items that the line links to, such as the volumes of a book series, with their short label. */
    readonly parts?: readonly { readonly item: string; readonly label: Text }[]
    /** A number that the page shows under the line, with its date. */
    readonly number?: NumberId
}

const store = (slug: string): string => `https://www.store.dsebastien.net/product/${slug}`
const plugin = (repo: string): string => `https://github.com/dsebastien/${repo}`

export const ITEMS: readonly Item[] = [
    // Products: from the store feed in a later step. The Knowii Community is
    // a product too, but it shows in the Community family only.
    {
        id: 'obsidian-starter-kit',
        family: 'products',
        name: 'Obsidian Starter Kit',
        href: store('obsidian-starter-kit'),
        line: {
            en: 'A ready-made Obsidian vault with templates, automation and an AI assistant.',
            fr: "Un coffre Obsidian prêt à l'emploi, avec des modèles, des automatisations et un assistant IA."
        },
        status: 'live'
    },
    {
        id: 'knowii-voice-ai',
        family: 'products',
        name: 'Knowii Voice AI',
        href: store('knowii-voice-ai'),
        line: {
            en: 'A desktop voice-to-text app. The AI runs on your own machine.',
            fr: "Une application de bureau qui transforme la voix en texte. L'IA tourne sur votre propre machine."
        },
        status: 'live'
    },
    {
        id: 'knowledge-worker-kit',
        family: 'products',
        name: 'Knowledge Worker Kit',
        href: store('knowledge-worker-kit'),
        line: {
            en: 'Everything I know about knowledge work, as a guide with a private community.',
            fr: 'Tout ce que je sais du travail intellectuel, sous forme de guide, avec une communauté privée.'
        },
        status: 'live'
    },
    {
        id: 'ai-ghostwriter-guide',
        family: 'products',
        name: 'Build Your AI Ghostwriter',
        href: store('ai-ghostwriter-guide'),
        line: {
            en: 'A guide to train an AI to write in your voice.',
            fr: 'Un guide pour apprendre à une IA à écrire avec votre voix.'
        },
        status: 'live'
    },
    {
        id: 'it-concepts-wall',
        family: 'products',
        name: 'IT Concepts Wall',
        href: store('it-concepts-wall'),
        line: {
            en: 'My personal IT research collection, for IT people.',
            fr: 'Ma collection personnelle de recherches en informatique, pour les informaticiens.'
        },
        status: 'live'
    },
    {
        id: 'everything-knowledge-bundle',
        family: 'products',
        name: 'Everything Knowledge Bundle',
        href: store('everything-knowledge-bundle'),
        line: {
            en: 'Most of my knowledge management products, in one bundle.',
            fr: 'La plupart de mes produits de gestion des connaissances, dans un seul pack.'
        },
        status: 'live'
    },
    {
        id: 'pkm-coaching',
        family: 'products',
        name: 'Personal Knowledge Management Coaching',
        href: store('pkm-coaching'),
        line: {
            en: 'One hour of one-to-one coaching on your knowledge management system.',
            fr: 'Une heure de coaching en tête-à-tête sur votre système de gestion des connaissances.'
        },
        status: 'live',
        // Shown on the Services page.
        shown: false
    },

    // Free resources.
    {
        id: 'pkm-library',
        family: 'free-resources',
        name: 'PKM Library',
        href: store('pkm-library'),
        line: {
            en: 'Nearly 2,000 resources about personal knowledge management, in my public notes.',
            fr: 'Près de 2\u202F000 ressources sur la gestion des connaissances personnelles, dans mes notes publiques.'
        },
        status: 'live'
    },
    {
        id: 'pkm-library-vault',
        family: 'free-resources',
        name: 'PKM Library vault',
        href: 'https://www.dsebastien.net/free-pkm-tools-database/',
        line: {
            en: 'The same library, as a small Obsidian vault.',
            fr: "La même bibliothèque, sous forme d'un petit coffre Obsidian."
        },
        status: 'live'
    },
    {
        id: 'ai-ready-starter',
        family: 'free-resources',
        name: 'AI Ready Starter',
        href: store('ai-ready-starter'),
        line: {
            en: 'A setup guide and four skills, so that your AI follows the rules of your vault.',
            fr: "Un guide d'installation et quatre skills, pour que votre IA suive les règles de votre coffre."
        },
        status: 'live'
    },
    {
        id: 'beginners-guide-obsidian',
        family: 'free-resources',
        name: "Beginner's Guide to Mastering Obsidian",
        href: 'https://www.dsebastien.net/free-beginners-guide-to-mastering-obsidian',
        line: {
            en: 'A PDF guide for people who start with Obsidian.',
            fr: 'Un guide PDF pour bien démarrer avec Obsidian.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-automation-guide',
        family: 'free-resources',
        name: 'Complete Guide to Obsidian Automation',
        href: 'https://www.dsebastien.net/free-complete-guide-to-obsidian-automation',
        line: {
            en: 'A PDF guide to automate Obsidian, from templates to AI agents.',
            fr: "Un guide PDF pour automatiser Obsidian, des modèles aux agents d'IA."
        },
        status: 'live'
    },
    {
        id: 'obsidian-search-cheat-sheet',
        family: 'free-resources',
        name: 'Obsidian Search Cheat Sheet',
        href: 'https://www.dsebastien.net/free-obsidian-search-cheat-sheet/',
        line: {
            en: 'Which Obsidian search tool to use, in which order. The free companion of The Obsidian Search Handbook.',
            fr: "Quel outil de recherche d'Obsidian utiliser, et dans quel ordre. Le compagnon gratuit de The Obsidian Search Handbook."
        },
        status: 'live'
    },
    {
        id: 'knowledge-system-checklist',
        family: 'free-resources',
        name: 'Knowledge Management System Checklist',
        href: 'https://www.dsebastien.net/free-knowledge-management-system-checklist',
        line: {
            en: 'A checklist to build your own knowledge system.',
            fr: 'Une checklist pour construire votre propre système de connaissances.'
        },
        status: 'live'
    },
    {
        id: 'km-101-workshop',
        family: 'free-resources',
        name: 'Knowledge Management 101 workshop',
        href: 'https://www.youtube.com/watch?v=VYqn9651pvA',
        line: {
            en: 'A recorded workshop for beginners, on YouTube.',
            fr: 'Un atelier enregistré pour les débutants, sur YouTube.'
        },
        status: 'live'
    },
    {
        id: 'free-ai-skills',
        family: 'free-resources',
        name: 'Free AI skills',
        href: 'https://github.com/dsebastien?tab=repositories&q=skill',
        line: {
            en: 'Open source skills for AI agents: Garmin, arXiv, Scholar, technical documentation and more.',
            fr: "Des skills open source pour les agents d'IA\u202F: Garmin, arXiv, Scholar, documentation technique, et d'autres."
        },
        status: 'live'
    },
    {
        id: 'atelier-ia-ecole',
        family: 'free-resources',
        name: "Atelier IA pour une direction d'école",
        href: 'https://developassion.github.io/atelier-ia-ecole-direction/',
        line: {
            en: 'The slides of my AI workshop for school leaders.',
            fr: "Les supports de mon atelier IA pour les directions d'école."
        },
        status: 'live',
        lang: 'fr'
    },

    // Courses.
    {
        id: 'obsidian-starter-course',
        family: 'courses',
        name: 'Obsidian Starter Course',
        href: store('obsidian-starter-course'),
        line: {
            en: 'A video course on Obsidian and personal knowledge management, for beginners.',
            fr: 'Un cours vidéo sur Obsidian et la gestion des connaissances personnelles, pour les débutants.'
        },
        status: 'live'
    },
    {
        id: 'knowledge-management-for-beginners',
        family: 'courses',
        name: 'Knowledge Management for Beginners',
        href: store('knowledge-management-for-beginners'),
        line: {
            en: 'A video course in nine modules, from the problems to your own system.',
            fr: 'Un cours vidéo en neuf modules, des problèmes de départ à votre propre système.'
        },
        status: 'live'
    },
    {
        id: 'ai-master-prompt',
        family: 'courses',
        name: 'Knowii AI Master Prompt Workshop',
        href: store('ai-master-prompt'),
        line: {
            en: 'A workshop recording: stop starting from zero each time you open ChatGPT or Claude.',
            fr: "L'enregistrement d'un atelier\u202F: arrêter de repartir de zéro à chaque fois que vous ouvrez ChatGPT ou Claude."
        },
        status: 'live'
    },
    {
        id: 'model-context-protocol',
        family: 'courses',
        name: 'Knowii Model Context Protocol (MCP) Masterclass',
        href: store('model-context-protocol'),
        line: {
            en: 'A workshop recording, to connect AI to your own data and tools.',
            fr: "L'enregistrement d'un atelier, pour connecter l'IA à vos propres données et outils."
        },
        status: 'live'
    },
    {
        id: 'clarity-101',
        family: 'courses',
        name: 'Knowii Clarity 101 Workshop',
        href: store('clarity-101'),
        line: {
            en: 'A workshop recording, to stop drifting and start designing your life.',
            fr: "L'enregistrement d'un atelier, pour arrêter de dériver et commencer à concevoir votre vie."
        },
        status: 'live'
    },
    {
        id: 'personal-organization-101',
        family: 'courses',
        name: 'Knowii Personal Organization 101',
        href: store('personal-organization-101'),
        line: {
            en: 'A workshop recording for beginners, to get your tasks under control.',
            fr: "L'enregistrement d'un atelier pour débutants, pour reprendre la main sur vos tâches."
        },
        status: 'live'
    },
    {
        id: 'journaling-deep-dive',
        family: 'courses',
        name: 'Journaling Deep Dive Workshop',
        href: store('journaling-deep-dive'),
        line: {
            en: 'A workshop recording on your journal as the operating system of your life.',
            fr: "L'enregistrement d'un atelier sur le journal comme système d'exploitation de votre vie."
        },
        status: 'live'
    },
    {
        id: 'learn-knowii',
        family: 'courses',
        name: 'Knowii Learning Paths',
        href: 'https://learn.knowii.net',
        line: {
            en: 'The order in which to go through what you own. For customers and members.',
            fr: "L'ordre dans lequel suivre ce que vous possédez. Pour les clients et les membres."
        },
        status: 'live'
    },

    // Books.
    {
        id: 'obsidian-search-handbook',
        family: 'books',
        name: 'The Obsidian Search Handbook',
        href: store('obsidian-search-handbook'),
        line: {
            en: 'How to find any note in Obsidian, when you need it. PDF and EPUB.',
            fr: "Comment retrouver n'importe quelle note dans Obsidian, au moment où vous en avez besoin. PDF et EPUB."
        },
        status: 'live'
    },
    {
        id: 'learn-typescript',
        family: 'books',
        name: 'Learn TypeScript by Building Web Applications',
        href: 'https://www.amazon.com/Learn-TypeScript-Building-Applications-understanding/dp/1789615860',
        line: {
            en: 'For developers who want to learn TypeScript. Published by Packt in 2019.',
            fr: 'Pour les développeurs qui veulent apprendre TypeScript. Publié par Packt en 2019.'
        },
        status: 'live'
    },
    {
        id: 'dev-concepts',
        family: 'books',
        name: 'Dev Concepts',
        href: 'https://dev-concepts.dev',
        line: {
            en: 'E-books on IT and software development, for junior developers.',
            fr: "Des e-books sur l'informatique et le développement logiciel, pour les développeurs juniors."
        },
        status: 'on-hold',
        units: 2,
        parts: [
            { item: 'dev-concepts-volume-01', label: { en: 'Volume 1', fr: 'Volume 1' } },
            { item: 'dev-concepts-volume-02', label: { en: 'Volume 2', fr: 'Volume 2' } }
        ]
    },
    {
        id: 'dev-concepts-volume-01',
        family: 'books',
        name: 'Dev Concepts Volume 1 - Software Craft',
        href: store('dev-concepts-volume-01'),
        line: {
            en: 'The first e-book of the series, on the mindset of software craft, for junior developers.',
            fr: "Le premier e-book de la série, sur l'état d'esprit de l'artisan logiciel, pour les développeurs juniors."
        },
        status: 'on-hold',
        // Linked as "Volume 1" from the Dev Concepts line.
        shown: false
    },
    {
        id: 'dev-concepts-volume-02',
        family: 'books',
        name: 'Dev Concepts Volume 2 - What Clients Need',
        href: store('dev-concepts-volume-02'),
        line: {
            en: 'The second e-book of the series, on what clients need, for junior developers.',
            fr: 'Le deuxième e-book de la série, sur ce dont les clients ont besoin, pour les développeurs juniors.'
        },
        status: 'on-hold',
        // Linked as "Volume 2" from the Dev Concepts line.
        shown: false
    },
    {
        id: 'dev-concepts-starter-bundle',
        family: 'books',
        name: 'Dev Concepts Starter Bundle',
        href: store('dev-concepts-starter-bundle'),
        line: {
            en: 'The first two Dev Concepts e-books, together.',
            fr: 'Les deux premiers e-books de Dev Concepts, ensemble.'
        },
        status: 'on-hold',
        shown: false
    },

    // Sites.
    {
        id: 'dsebastien-net',
        family: 'sites',
        name: 'dsebastien.net',
        href: 'https://www.dsebastien.net',
        line: {
            en: 'My main site: articles, the newsletter and news.',
            fr: 'Mon site principal\u202F: articles, newsletter et actualités.'
        },
        status: 'live'
    },
    {
        id: 'notes-site',
        family: 'sites',
        name: 'notes.dsebastien.net',
        href: 'https://notes.dsebastien.net',
        line: {
            en: 'My public notes, published from my Obsidian vault.',
            fr: 'Mes notes publiques, publiées depuis mon coffre Obsidian.'
        },
        status: 'live',
        number: 'public-notes'
    },
    {
        id: 'concepts-site',
        family: 'sites',
        name: 'concepts.dsebastien.net',
        href: 'https://concepts.dsebastien.net',
        line: {
            en: 'Concepts, mental models and frameworks, one card each.',
            fr: 'Des concepts, des modèles mentaux et des frameworks, une fiche pour chacun.'
        },
        status: 'live',
        number: 'concepts'
    },
    {
        id: 'tools-site',
        family: 'sites',
        name: 'tools.dsebastien.net',
        href: 'https://tools.dsebastien.net',
        line: {
            en: 'The tools, plugins and utilities that I built.',
            fr: "Les outils, plugins et utilitaires que j'ai construits."
        },
        status: 'live'
    },
    {
        id: 'store-site',
        family: 'sites',
        name: 'store.dsebastien.net',
        href: 'https://www.store.dsebastien.net',
        line: {
            en: 'My store. It sells and delivers all my products.',
            fr: 'Ma boutique. Elle vend et livre tous mes produits.'
        },
        status: 'live'
    },
    {
        id: 'obsidianstarterkit-com',
        family: 'sites',
        name: 'obsidianstarterkit.com',
        href: 'https://obsidianstarterkit.com',
        line: {
            en: 'The home page of the Obsidian Starter Kit.',
            fr: "La page d'accueil de l'Obsidian Starter Kit."
        },
        status: 'live'
    },
    {
        id: 'kmfb-site',
        family: 'sites',
        name: 'knowledge-management-for-beginners.com',
        href: 'https://knowledge-management-for-beginners.com',
        line: {
            en: 'The home page of the Knowledge Management for Beginners course.',
            fr: "La page d'accueil de la formation Knowledge Management for Beginners."
        },
        status: 'live'
    },
    {
        id: 'voice-ai-site',
        family: 'sites',
        name: 'voice-ai.knowii.net',
        href: 'https://voice-ai.knowii.net',
        line: {
            en: 'The home page and the documentation of Knowii Voice AI.',
            fr: "La page d'accueil et la documentation de Knowii Voice AI."
        },
        status: 'live'
    },
    {
        id: 'pkm-wiki',
        family: 'sites',
        name: 'pkm-wiki.knowii.net',
        href: 'https://pkm-wiki.knowii.net',
        line: {
            en: 'A wiki about personal knowledge management, for people and for AI agents.',
            fr: "Un wiki sur la gestion des connaissances personnelles, pour les humains et pour les agents d'IA."
        },
        status: 'live'
    },

    // Newsletter, with its cross-posts.
    {
        id: 'newsletter',
        family: 'newsletter',
        name: "DeveloPassion's Newsletter",
        href: 'https://www.dsebastien.net/newsletter/',
        line: {
            en: 'Read it and subscribe on my main site, or with the form at the bottom of this page.',
            fr: 'Lisez-la et abonnez-vous sur mon site principal, ou avec le formulaire en bas de cette page.'
        },
        status: 'live'
    },
    {
        id: 'newsletter-linkedin',
        family: 'newsletter',
        name: 'The newsletter on LinkedIn',
        href: 'https://www.linkedin.com/newsletters/6981541322369200128',
        line: {
            en: 'The same issues, for LinkedIn readers.',
            fr: 'Les mêmes numéros, pour les lecteurs de LinkedIn.'
        },
        status: 'live'
    },
    {
        id: 'pkm-journal',
        family: 'newsletter',
        name: 'PKM Journal',
        href: 'https://pkmjournal.com',
        line: {
            en: 'My Medium publication about personal knowledge management.',
            fr: 'Ma publication Medium sur la gestion des connaissances personnelles.'
        },
        status: 'on-hold'
    },
    {
        id: 'substack',
        family: 'newsletter',
        name: 'Substack',
        href: 'https://developassion.substack.com',
        line: {
            en: 'My newsletter, for Substack readers.',
            fr: 'Ma newsletter, pour les lecteurs de Substack.'
        },
        status: 'on-hold'
    },
    {
        id: 'podcast',
        family: 'newsletter',
        name: "DeveloPassion's Podcast",
        href: 'https://developassion.substack.com/podcast',
        line: {
            en: 'My most popular articles, in audio.',
            fr: 'Mes articles les plus lus, en audio.'
        },
        status: 'on-hold',
        group: 'audio-video'
    },
    {
        id: 'youtube',
        family: 'newsletter',
        name: 'YouTube channel',
        href: 'https://www.youtube.com/@dsebastien',
        line: {
            en: 'My videos about knowledge management and Obsidian.',
            fr: 'Mes vidéos sur la gestion des connaissances et Obsidian.'
        },
        status: 'on-hold',
        group: 'audio-video'
    },
    {
        id: 'pkm-daily',
        family: 'newsletter',
        name: 'PKM Daily',
        href: 'https://x.com/PkmDaily',
        line: {
            en: 'News about personal knowledge management, on X.',
            fr: 'Des nouvelles de la gestion des connaissances personnelles, sur X.'
        },
        status: 'on-hold',
        group: 'audio-video'
    },

    // Community: the Knowii Community shows here only (store id).
    {
        id: 'knowii-community',
        family: 'community',
        name: 'Knowii Community',
        href: store('knowii-community'),
        line: {
            en: "A community of practice for knowledge work and AI. It's at the center of everything I do.",
            fr: 'Une communauté de pratique autour du travail intellectuel et de l\'IA. Elle est au centre de tout ce que je fais.'
        },
        status: 'live'
    },
    {
        id: 'subreddit',
        family: 'community',
        name: 'r/PersonalKnowledgeMgmt',
        href: 'https://www.reddit.com/r/PersonalKnowledgeMgmt/',
        line: {
            en: 'A subreddit about personal knowledge management.',
            fr: 'Un subreddit sur la gestion des connaissances personnelles.'
        },
        status: 'on-hold'
    },

    // Plugins: from the Obsidian community list in a later step. The id is the repository name.
    {
        id: 'obsidian-dataview-serializer',
        family: 'plugins',
        name: 'Dataview Serializer',
        href: plugin('obsidian-dataview-serializer'),
        line: {
            en: 'Writes the results of Dataview queries as Markdown.',
            fr: 'Écrit les résultats des requêtes Dataview en Markdown.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-update-time',
        family: 'plugins',
        name: 'Update Time',
        href: plugin('obsidian-update-time'),
        line: {
            en: 'Keeps the creation and update times of each note.',
            fr: 'Garde la date de création et de mise à jour de chaque note.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-journal-base',
        family: 'plugins',
        name: 'Journal Bases',
        href: plugin('obsidian-journal-base'),
        line: {
            en: 'Base views for journaling and periodic reviews.',
            fr: 'Des vues Bases pour le journal et les revues périodiques.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-life-tracker-base-view',
        family: 'plugins',
        name: 'Life Tracker',
        href: plugin('obsidian-life-tracker-base-view'),
        line: {
            en: 'Capture and visualize life data in Bases.',
            fr: 'Capturer et visualiser les données de votre vie dans Bases.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-kanban-action-planner',
        family: 'plugins',
        name: 'Kanban Action Planner',
        href: plugin('obsidian-kanban-action-planner'),
        line: {
            en: 'Kanban boards and calendars in Bases.',
            fr: 'Des tableaux Kanban et des calendriers dans Bases.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-graph-explorer-base-view',
        family: 'plugins',
        name: 'Graph Explorer Base View',
        href: plugin('obsidian-graph-explorer-base-view'),
        line: {
            en: 'An interactive graph as a Bases view.',
            fr: 'Un graphe interactif sous forme de vue Bases.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-bookshelf',
        family: 'plugins',
        name: 'Bookshelf Base',
        href: plugin('obsidian-bookshelf'),
        line: {
            en: 'A bookshelf view for Bases, with real covers.',
            fr: 'Une vue bibliothèque pour Bases, avec les vraies couvertures.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-time-machine',
        family: 'plugins',
        name: 'Time Machine',
        href: plugin('obsidian-time-machine'),
        line: {
            en: 'Browse, compare and restore snapshots of a note.',
            fr: "Parcourir, comparer et restaurer les versions d'une note."
        },
        status: 'live'
    },
    {
        id: 'obsidian-hidden-folders-access',
        family: 'plugins',
        name: 'Hidden Folders Access',
        href: plugin('obsidian-hidden-folders-access'),
        line: {
            en: 'Index hidden root folders such as .claude.',
            fr: 'Indexer les dossiers cachés à la racine, comme .claude.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-expander',
        family: 'plugins',
        name: 'Expander',
        href: plugin('obsidian-expander'),
        line: {
            en: 'Replace variables across the vault.',
            fr: 'Remplacer des variables dans tout le coffre.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-cli-rest',
        family: 'plugins',
        name: 'REST and MCP server',
        href: plugin('obsidian-cli-rest'),
        line: {
            en: 'Obsidian CLI commands as a local HTTP API and MCP server.',
            fr: "Les commandes de l'Obsidian CLI comme API HTTP locale et serveur MCP."
        },
        status: 'live'
    },
    {
        id: 'obsidian-agentic-resource-discovery-server',
        family: 'plugins',
        name: 'Agentic Resource Discovery Server',
        href: plugin('obsidian-agentic-resource-discovery-server'),
        line: {
            en: 'Serves AI skills and tools to agents.',
            fr: "Met des skills et des outils d'IA à disposition des agents."
        },
        status: 'live'
    },
    {
        id: 'obsidian-ai-editor',
        family: 'plugins',
        name: 'AI Editors',
        href: plugin('obsidian-ai-editor'),
        line: {
            en: 'AI editors and panels to review and draft notes.',
            fr: 'Des éditeurs et des panneaux IA pour relire et rédiger vos notes.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-transcriber',
        family: 'plugins',
        name: 'Transcriber',
        href: plugin('obsidian-transcriber'),
        line: {
            en: 'Images to Markdown, with local vision models.',
            fr: 'Des images en Markdown, avec des modèles de vision locaux.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-replicate',
        family: 'plugins',
        name: 'Replicate',
        href: plugin('obsidian-replicate'),
        line: {
            en: 'AI image generation through Replicate.',
            fr: "La génération d'images par IA avec Replicate."
        },
        status: 'live'
    },
    {
        id: 'obsidian-typefully',
        family: 'plugins',
        name: 'Typefully',
        href: plugin('obsidian-typefully'),
        line: {
            en: 'Social posts through Typefully.',
            fr: 'Vos publications sur les réseaux sociaux avec Typefully.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-ghost-publish',
        family: 'plugins',
        name: 'Ghost Publish',
        href: plugin('obsidian-ghost-publish'),
        line: {
            en: 'Publish notes to a Ghost blog.',
            fr: 'Publier vos notes sur un blog Ghost.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-book-exporter',
        family: 'plugins',
        name: 'Book Exporter',
        href: plugin('obsidian-book-exporter'),
        line: {
            en: 'Export books to EPUB and PDF.',
            fr: 'Exporter des livres en EPUB et en PDF.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-remarkable-sync',
        family: 'plugins',
        name: 'Remarkable Synchronizer',
        href: plugin('obsidian-remarkable-sync'),
        line: {
            en: 'Sync reMarkable notebook pages as images.',
            fr: 'Synchroniser les pages de vos carnets reMarkable en images.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-music-practice',
        family: 'plugins',
        name: 'Music Practice',
        href: plugin('obsidian-music-practice'),
        line: {
            en: 'A practice log and session plans for musicians.',
            fr: 'Un journal de pratique et des plans de séance pour les musiciens.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-note-village',
        family: 'plugins',
        name: 'Note Village',
        href: plugin('obsidian-note-village'),
        line: {
            en: 'A pixel-art village where your notes become villagers.',
            fr: 'Un village en pixel art où vos notes deviennent des villageois.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-knowii-community',
        family: 'plugins',
        name: 'Knowii Community',
        href: 'https://github.com/knowii-oss/obsidian-knowii-community',
        line: {
            en: 'The Knowii Community, inside your vault.',
            fr: 'La Knowii Community, dans votre coffre.'
        },
        status: 'live'
    },

    // Open source: a selection, no generated list.
    {
        id: 'typedmark',
        family: 'open-source',
        name: 'TypedMark',
        href: 'https://github.com/DeveloPassion/TypedMark',
        line: {
            en: 'An open specification for typed Markdown note systems.',
            fr: 'Une spécification ouverte pour les systèmes de notes Markdown typées.'
        },
        status: 'live'
    },
    {
        id: 'ai-wiki-template',
        family: 'open-source',
        name: 'AI Wiki Template',
        href: 'https://github.com/dsebastien/ai-wiki-template',
        line: {
            en: 'A static-site template for cross-linked Markdown wikis.',
            fr: 'Un modèle de site statique pour des wikis Markdown liés entre eux.'
        },
        status: 'live'
    },
    {
        id: 'claude-code-clean-commits',
        family: 'open-source',
        name: 'Claude Code Clean Commits',
        href: 'https://github.com/dsebastien/claude-code-clean-commits',
        line: {
            en: 'A Claude Code plugin that groups changes into clean commits.',
            fr: 'Un plugin Claude Code qui regroupe les changements en commits propres.'
        },
        status: 'live'
    },
    {
        id: 'claude-epic-status-line',
        family: 'open-source',
        name: 'Claude Epic Status Line',
        href: 'https://github.com/dsebastien/claude-epic-status-line',
        line: {
            en: 'A status line for Claude Code.',
            fr: 'Une ligne de statut pour Claude Code.'
        },
        status: 'live'
    },
    {
        id: 'ai-session-replay',
        family: 'open-source',
        name: 'AI Session Replay',
        href: 'https://github.com/dsebastien/ai-session-replay',
        line: {
            en: 'An app to index and review AI coding sessions.',
            fr: "Une application pour indexer et relire les sessions de code avec l'IA."
        },
        status: 'live'
    },
    {
        id: 'github-radar',
        family: 'open-source',
        name: 'GitHub Radar',
        href: 'https://github.com/dsebastien/github-radar',
        line: {
            en: 'Keep open issues and pull requests on your radar.',
            fr: 'Garder un œil sur les issues et les pull requests ouvertes.'
        },
        status: 'live'
    },
    {
        id: 'music-notation',
        family: 'open-source',
        name: 'Music Notation',
        href: 'https://github.com/dsebastien/music-notation',
        line: {
            en: 'Chord diagrams and tabs as SVG, from text.',
            fr: 'Des diagrammes d\'accords et des tablatures en SVG, à partir de texte.'
        },
        status: 'live'
    },
    {
        id: 'dsebastien-website',
        family: 'open-source',
        name: 'Notes website',
        href: 'https://github.com/dsebastien/dsebastien-website',
        line: {
            en: 'The source of my public notes site.',
            fr: 'Le code source de mon site de notes publiques.'
        },
        status: 'live'
    }
]

/** The links of a family on the catalog page, beside its items. */
export const FAMILY_LINKS: Readonly<Partial<Record<FamilyId, string>>> = {
    products: 'https://www.store.dsebastien.net',
    'free-resources': 'https://www.dsebastien.net/free/',
    books: 'https://www.dsebastien.net/books/'
}

/** The GitHub links of the Open source family. */
export const OPEN_SOURCE_LINKS = {
    repositories: 'https://github.com/dsebastien?tab=repositories',
    developassion: 'https://github.com/DeveloPassion',
    knowiiOss: 'https://github.com/knowii-oss'
} as const

/** An item by its id. */
export function itemById(id: string): Item {
    const item = ITEMS.find((entry) => entry.id === id)
    if (item === undefined) {
        throw new Error(`No catalog item "${id}"`)
    }
    return item
}

/** The items that the catalog page shows in a family, in the order of this file. */
export function itemsOf(family: FamilyId): readonly Item[] {
    return ITEMS.filter((item) => item.family === family && item.shown !== false)
}

/** The number of things in a family, from its shown items (an item counts its `units`). */
export function itemCount(family: FamilyId): number {
    return itemsOf(family).reduce((sum, item) => sum + (item.units ?? 1), 0)
}

/** The store: where all my products are sold. */
export const CATALOG_STORE = 'https://www.store.dsebastien.net'
