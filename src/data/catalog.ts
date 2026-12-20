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
// 4. The store items and the plugins take their name and their link from
//    their source (the store feed, the Obsidian community list), through the
//    snapshot of the sources (`src/sources/`, written before each build).
//    This file keeps what the sources do not hold: the family, the line in
//    both languages, the status, `shown` and the order. The id of an item is
//    its id in the store feed (`from: 'store'`), its repository name for a
//    plugin (`from: 'obsidian'`), otherwise a short id. The merge rules are in
//    `src/sources/merge.ts`: a feed id that this file does not know stops the
//    build (a new product is not launched until it is here), a store item that
//    left the feed is left out with a warning, a plugin that left the list
//    stops the build. No price is read.
// 5. A store item that the page does not show as a line (`shown: false`)
//    stays here with its line: the command palette, the Markdown form and
//    `/mcp` read the whole catalog.

import type { PartialText, Text } from '../i18n/lang.ts'
import type { NumberId } from './numbers.ts'
import { mergeCatalog } from '../sources/merge.ts'
import { SNAPSHOT, SNAPSHOT_PROBLEM } from '../sources/snapshot.ts'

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
    /**
     * Where the number of the family comes from: its shown items, the
     * entries of the store feed (all my products, more than the family
     * lists), or a hand number with its date. Read it with `familyCount()`.
     */
    readonly count: { readonly from: 'items' } | { readonly from: 'store' } | { readonly from: 'number'; readonly id: NumberId }
}

export const FAMILIES: readonly Family[] = [
    {
        id: 'products',
        name: { en: 'Products', fr: 'Produits' },
        blurb: {
            en: 'The Knowii membership, the Obsidian Starter Kit, Knowii Voice AI and more.',
            fr: "L'abonnement Knowii, l'Obsidian Starter Kit, Knowii Voice AI et d'autres."
        },
        count: { from: 'store' }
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
        name: { en: 'Obsidian plugins', fr: 'Plugins Obsidian' },
        blurb: {
            en: 'Free and open source, in the official community directory.',
            fr: "Gratuits et open source, dans l'annuaire officiel de la communauté."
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

/** What every entry of this file holds: what the sources do not hold. */
type EntryCommon = Omit<Item, 'name' | 'href'>

/**
 * An entry of this file. A store item (`from: 'store'`, the id of the store
 * feed) and a plugin (`from: 'obsidian'`, the repository name) get their name
 * and their link from their source (`src/sources/merge.ts`); any other entry
 * has its own. A store item may keep a `name` of its own only where the name
 * of the feed is a sales title that does not read as a name on this site.
 */
export type CatalogEntry =
    | (EntryCommon & { readonly from: 'store'; readonly name?: string })
    | (EntryCommon & { readonly from: 'obsidian' })
    | (EntryCommon & { readonly from?: undefined; readonly name: string; readonly href: string })

const ENTRIES: readonly CatalogEntry[] = [
    // Products, from the store feed. The Knowii Community is a product too,
    // but it shows in the Community family only.
    {
        id: 'obsidian-starter-kit',
        from: 'store',
        family: 'products',
        line: {
            en: 'A ready-made Obsidian vault with templates, automation and an AI assistant.',
            fr: "Un coffre Obsidian prêt à l'emploi, avec des modèles, des automatisations et un assistant IA."
        },
        status: 'live'
    },
    {
        id: 'knowii-voice-ai',
        from: 'store',
        family: 'products',
        line: {
            en: 'A desktop voice-to-text app. The AI runs on your own machine.',
            fr: "Une application de bureau qui transforme la voix en texte. L'IA tourne sur votre propre machine."
        },
        status: 'live'
    },
    {
        id: 'knowledge-worker-kit',
        from: 'store',
        family: 'products',
        line: {
            en: 'Everything I know about knowledge work, as a guide with a private community.',
            fr: 'Tout ce que je sais du travail intellectuel, sous forme de guide, avec une communauté privée.'
        },
        status: 'live'
    },
    {
        id: 'ai-ghostwriter-guide',
        from: 'store',
        family: 'products',
        line: {
            en: 'A guide to train an AI to write in your voice.',
            fr: 'Un guide pour apprendre à une IA à écrire avec votre voix.'
        },
        status: 'live'
    },
    {
        id: 'it-concepts-wall',
        from: 'store',
        family: 'products',
        line: {
            en: 'My personal IT research collection, for IT people.',
            fr: 'Ma collection personnelle de recherches en informatique, pour les informaticiens.'
        },
        status: 'live'
    },
    {
        id: 'everything-knowledge-bundle',
        from: 'store',
        family: 'products',
        line: {
            en: 'Most of my knowledge management products, in one bundle.',
            fr: 'La plupart de mes produits de gestion des connaissances, dans un seul pack.'
        },
        status: 'live'
    },
    {
        id: 'pkm-coaching',
        from: 'store',
        family: 'products',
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
        from: 'store',
        // The feed names it "PKM Library: Nearly 2,000 Free PKM Resources", a sales title that the line repeats.
        name: 'PKM Library',
        family: 'free-resources',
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
        from: 'store',
        family: 'free-resources',
        line: {
            en: 'A setup guide and four skills, so that your AI follows the rules of your vault.',
            fr: "Un guide d'installation et quatre skills, pour que votre IA suive les règles de votre coffre."
        },
        status: 'live'
    },
    {
        id: 'beginners-guide-obsidian',
        from: 'store',
        family: 'free-resources',
        line: {
            en: 'A PDF guide for people who start with Obsidian.',
            fr: 'Un guide PDF pour bien démarrer avec Obsidian.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-automation-guide',
        from: 'store',
        family: 'free-resources',
        line: {
            en: 'A PDF guide to automate Obsidian, from templates to AI agents.',
            fr: "Un guide PDF pour automatiser Obsidian, des modèles aux agents d'IA."
        },
        status: 'live'
    },
    {
        id: 'obsidian-search-cheat-sheet',
        from: 'store',
        family: 'free-resources',
        line: {
            en: 'Which Obsidian search tool to use, in which order. The free companion of The Obsidian Search Handbook.',
            fr: "Quel outil de recherche d'Obsidian utiliser, et dans quel ordre. Le compagnon gratuit de The Obsidian Search Handbook."
        },
        status: 'live'
    },
    {
        id: 'knowledge-system-checklist',
        from: 'store',
        family: 'free-resources',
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
        from: 'store',
        family: 'courses',
        line: {
            en: 'A video course on Obsidian and personal knowledge management, for beginners.',
            fr: 'Un cours vidéo sur Obsidian et la gestion des connaissances personnelles, pour les débutants.'
        },
        status: 'live'
    },
    {
        id: 'knowledge-management-for-beginners',
        from: 'store',
        family: 'courses',
        line: {
            en: 'A video course in nine modules, from the problems to your own system.',
            fr: 'Un cours vidéo en neuf modules, des problèmes de départ à votre propre système.'
        },
        status: 'live'
    },
    {
        id: 'ai-master-prompt',
        from: 'store',
        family: 'courses',
        line: {
            en: 'A workshop recording: stop starting from zero each time you open ChatGPT or Claude.',
            fr: "L'enregistrement d'un atelier\u202F: arrêter de repartir de zéro à chaque fois que vous ouvrez ChatGPT ou Claude."
        },
        status: 'live'
    },
    {
        id: 'model-context-protocol',
        from: 'store',
        family: 'courses',
        line: {
            en: 'A workshop recording, to connect AI to your own data and tools.',
            fr: "L'enregistrement d'un atelier, pour connecter l'IA à vos propres données et outils."
        },
        status: 'live'
    },
    {
        id: 'clarity-101',
        from: 'store',
        family: 'courses',
        line: {
            en: 'A workshop recording, to stop drifting and start designing your life.',
            fr: "L'enregistrement d'un atelier, pour arrêter de dériver et commencer à concevoir votre vie."
        },
        status: 'live'
    },
    {
        id: 'personal-organization-101',
        from: 'store',
        family: 'courses',
        line: {
            en: 'A workshop recording for beginners, to get your tasks under control.',
            fr: "L'enregistrement d'un atelier pour débutants, pour reprendre la main sur vos tâches."
        },
        status: 'live'
    },
    {
        id: 'journaling-deep-dive',
        from: 'store',
        family: 'courses',
        line: {
            en: 'A workshop recording on your journal as the operating system of your life.',
            fr: "L'enregistrement d'un atelier sur le journal comme système d'exploitation de votre vie."
        },
        status: 'live'
    },

    // Books.
    {
        id: 'obsidian-search-handbook',
        from: 'store',
        family: 'books',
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
        from: 'store',
        family: 'books',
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
        from: 'store',
        family: 'books',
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
        from: 'store',
        family: 'books',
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
        id: 'learn-knowii',
        family: 'sites',
        name: 'Knowii Learning Paths',
        href: 'https://learn.knowii.net',
        line: {
            en: 'The order in which to go through what you own. For customers and members.',
            fr: "L'ordre dans lequel suivre ce que vous possédez. Pour les clients et les membres."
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
        from: 'store',
        // The feed names it "Knowii: Complete Knowledge System & Community", a sales title; the copy of
        // the catalog page puts this name in a sentence.
        name: 'Knowii Community',
        family: 'community',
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

    // Plugins, from the Obsidian community list. The id is the repository name.
    {
        id: 'obsidian-dataview-serializer',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Writes the results of Dataview queries as Markdown.',
            fr: 'Écrit les résultats des requêtes Dataview en Markdown.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-update-time',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Keeps the creation and update times of each note.',
            fr: 'Garde la date de création et de mise à jour de chaque note.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-journal-base',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Base views for journaling and periodic reviews.',
            fr: 'Des vues Bases pour le journal et les revues périodiques.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-life-tracker-base-view',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Capture and visualize life data in Bases.',
            fr: 'Capturer et visualiser les données de votre vie dans Bases.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-kanban-action-planner',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Kanban boards and calendars in Bases.',
            fr: 'Des tableaux Kanban et des calendriers dans Bases.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-graph-explorer-base-view',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'An interactive graph as a Bases view.',
            fr: 'Un graphe interactif sous forme de vue Bases.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-bookshelf',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'A bookshelf view for Bases, with real covers.',
            fr: 'Une vue bibliothèque pour Bases, avec les vraies couvertures.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-time-machine',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Browse, compare and restore snapshots of a note.',
            fr: "Parcourir, comparer et restaurer les versions d'une note."
        },
        status: 'live'
    },
    {
        id: 'obsidian-hidden-folders-access',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Index hidden root folders such as .claude.',
            fr: 'Indexer les dossiers cachés à la racine, comme .claude.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-expander',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Replace variables across the vault.',
            fr: 'Remplacer des variables dans tout le coffre.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-cli-rest',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Obsidian CLI commands as a local HTTP API and MCP server.',
            fr: "Les commandes de l'Obsidian CLI comme API HTTP locale et serveur MCP."
        },
        status: 'live'
    },
    {
        id: 'obsidian-agentic-resource-discovery-server',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Serves AI skills and tools to agents.',
            fr: "Met des skills et des outils d'IA à disposition des agents."
        },
        status: 'live'
    },
    {
        id: 'obsidian-ai-editor',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'AI editors and panels to review and draft notes.',
            fr: 'Des éditeurs et des panneaux IA pour relire et rédiger vos notes.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-transcriber',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Images to Markdown, with local vision models.',
            fr: 'Des images en Markdown, avec des modèles de vision locaux.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-replicate',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'AI image generation through Replicate.',
            fr: "La génération d'images par IA avec Replicate."
        },
        status: 'live'
    },
    {
        id: 'obsidian-typefully',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Social posts through Typefully.',
            fr: 'Vos publications sur les réseaux sociaux avec Typefully.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-ghost-publish',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Publish notes to a Ghost blog.',
            fr: 'Publier vos notes sur un blog Ghost.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-book-exporter',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Export books to EPUB and PDF.',
            fr: 'Exporter des livres en EPUB et en PDF.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-remarkable-sync',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'Sync reMarkable notebook pages as images.',
            fr: 'Synchroniser les pages de vos carnets reMarkable en images.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-music-practice',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'A practice log and session plans for musicians.',
            fr: 'Un journal de pratique et des plans de séance pour les musiciens.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-note-village',
        from: 'obsidian',
        family: 'plugins',
        line: {
            en: 'A pixel-art village where your notes become villagers.',
            fr: 'Un village en pixel art où vos notes deviennent des villageois.'
        },
        status: 'live'
    },
    {
        id: 'obsidian-knowii-community',
        from: 'obsidian',
        family: 'plugins',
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

const MERGED = mergeCatalog(ENTRIES, SNAPSHOT)

/** The items of the catalog: the entries above, with the names and links of their sources. */
export const ITEMS: readonly Item[] = MERGED.items

/** The entries of this file, before the merge with the sources: for `tools/sources.ts`. */
export function catalogEntries(): readonly CatalogEntry[] {
    return ENTRIES
}

/**
 * The problems of the sources: errors stop the build (the data check), and
 * warnings are printed. A wrong snapshot is an error.
 */
export function sourceProblems(): { readonly errors: readonly string[]; readonly warnings: readonly string[] } {
    return {
        errors: [...(SNAPSHOT_PROBLEM === undefined ? [] : [SNAPSHOT_PROBLEM]), ...MERGED.errors],
        warnings: MERGED.warnings
    }
}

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
export function itemCount(family: FamilyId, items: readonly Item[] = ITEMS): number {
    return items.filter((item) => item.family === family && item.shown !== false).reduce((sum, item) => sum + (item.units ?? 1), 0)
}

/**
 * The count of a family that does not come from a hand number: the entries of
 * the store feed (`from: 'store'`), or the shown items of `items`
 * (`from: 'items'`). The pages, the Markdown forms and `/mcp` all read it
 * here. A family with `from: 'number'` has no such count: read its number.
 */
export function familyCount(family: Family, items: readonly Item[] = ITEMS): number {
    switch (family.count.from) {
        case 'store':
            return SNAPSHOT.store.length
        case 'items':
            return itemCount(family.id, items)
        case 'number':
            throw new Error(`The family "${family.id}" shows the number "${family.count.id}"`)
    }
}

/** The store: where all my products are sold. */
export const CATALOG_STORE = 'https://www.store.dsebastien.net'
