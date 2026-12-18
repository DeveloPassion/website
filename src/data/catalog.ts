// The catalog: what I make, in nine families, with one link for each item.
// Each item shows one time, in its best family.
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
//    here as in the approved mockups.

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
            fr: "Des guides, des checklists, la PKM Library et des skills d'IA gratuits."
        },
        count: { from: 'items' }
    },
    {
        id: 'courses',
        name: { en: 'Courses', fr: 'Formations' },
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
            en: 'My notes, my concepts and tools websites, and the store.',
            fr: "Mes notes, mes sites de concepts et d'outils, et la boutique."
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
            en: 'Obsidian plugins on the community site.',
            fr: 'Des plugins Obsidian sur le site de la communauté.'
        },
        count: { from: 'number', id: 'obsidian-plugins' }
    },
    {
        id: 'open-source',
        name: { en: 'Open source', fr: 'Open source' },
        blurb: { en: 'Public projects on GitHub.', fr: 'Des projets publics sur GitHub.' },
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
    /** The language of the item itself, when it is not English (marked on both language versions). */
    readonly lang?: 'fr'
    /** How many things the item counts for in its family (two volumes in one item). Default 1. */
    readonly units?: number
    /** A sub-list of the family. */
    readonly group?: 'audio-video'
    /** Extra links of the item, such as the volumes of a book series. */
    readonly parts?: readonly { readonly name: string; readonly href: string }[]
}

const store = (slug: string): string => `https://www.store.dsebastien.net/product/${slug}`
const plugin = (repo: string): string => `https://github.com/dsebastien/${repo}`

export const ITEMS: readonly Item[] = [
    // Products: from the store feed in a later step.
    { id: 'knowii', family: 'products', name: 'Knowii: Complete Knowledge System & Community', href: store('knowii-community'), line: { en: 'The membership: a community, courses and tools.' }, status: 'live' },
    { id: 'obsidian-starter-kit', family: 'products', name: 'Obsidian Starter Kit', href: store('obsidian-starter-kit'), line: { en: 'A ready-made Obsidian vault with templates, automation and an AI assistant.' }, status: 'live' },
    { id: 'knowii-voice-ai', family: 'products', name: 'Knowii Voice AI', href: store('knowii-voice-ai'), line: { en: 'A desktop voice-to-text app. The AI runs on your machine.' }, status: 'live' },
    { id: 'knowledge-worker-kit', family: 'products', name: 'Knowledge Worker Kit', href: store('knowledge-worker-kit'), line: { en: 'A guide and a private community for knowledge workers.' }, status: 'live' },
    { id: 'ai-ghostwriter-guide', family: 'products', name: 'Build Your AI Ghostwriter', href: store('ai-ghostwriter-guide'), line: { en: 'A guide to train an AI to write like you.' }, status: 'live' },
    { id: 'it-concepts-wall', family: 'products', name: 'IT Concepts Wall', href: store('it-concepts-wall'), line: { en: 'My personal IT research collection.' }, status: 'live' },
    { id: 'everything-knowledge-bundle', family: 'products', name: 'Everything Knowledge Bundle', href: store('everything-knowledge-bundle'), line: { en: 'Most of my knowledge management products in one bundle.' }, status: 'live' },

    // Free resources.
    { id: 'pkm-library', family: 'free-resources', name: 'PKM Library', href: store('pkm-library'), line: { en: 'Nearly 2,000 resources about personal knowledge management, in my public notes.' }, status: 'live' },
    { id: 'pkm-library-vault', family: 'free-resources', name: 'PKM Library vault', href: 'https://www.dsebastien.net/free-pkm-tools-database/', line: { en: 'The library as a small Obsidian vault.' }, status: 'live' },
    { id: 'ai-ready-starter', family: 'free-resources', name: 'AI Ready Starter', href: store('ai-ready-starter'), line: { en: 'A setup guide and four skills, so that your AI knows the rules of your vault.' }, status: 'live' },
    { id: 'beginners-guide-obsidian', family: 'free-resources', name: "Beginner's Guide to Mastering Obsidian", href: 'https://www.dsebastien.net/free-beginners-guide-to-mastering-obsidian', line: { en: 'A PDF guide for people who start with Obsidian.' }, status: 'live' },
    { id: 'obsidian-automation-guide', family: 'free-resources', name: 'Complete Guide to Obsidian Automation', href: 'https://www.dsebastien.net/free-complete-guide-to-obsidian-automation', line: { en: 'A PDF guide, from templates to AI agents.' }, status: 'live' },
    { id: 'obsidian-search-cheat-sheet', family: 'free-resources', name: 'Obsidian Search Cheat Sheet', href: 'https://www.dsebastien.net/free-obsidian-search-cheat-sheet/', line: { en: 'The free companion of The Obsidian Search Handbook.' }, status: 'live' },
    { id: 'km-system-checklist', family: 'free-resources', name: 'Knowledge Management System Checklist', href: 'https://www.dsebastien.net/free-knowledge-management-system-checklist', line: { en: 'A checklist to build a knowledge system.' }, status: 'live' },
    { id: 'km-101-workshop', family: 'free-resources', name: 'Knowledge Management 101 workshop', href: 'https://www.youtube.com/watch?v=VYqn9651pvA', line: { en: 'A recorded workshop, on YouTube.' }, status: 'live' },
    { id: 'free-ai-skills', family: 'free-resources', name: 'Free AI skills', href: 'https://github.com/dsebastien?tab=repositories&q=skill', line: { en: 'Open source skills for AI agents: Garmin, arXiv, Scholar, technical documentation and more.' }, status: 'live' },
    { id: 'atelier-ia-ecole-direction', family: 'free-resources', name: "Atelier IA pour une direction d'école", href: 'https://developassion.github.io/atelier-ia-ecole-direction/', line: { en: 'The slides of my AI workshop for the direction of a school.' }, status: 'live', lang: 'fr' },

    // Courses.
    { id: 'obsidian-starter-course', family: 'courses', name: 'Obsidian Starter Course', href: store('obsidian-starter-course'), line: { en: 'A video course on Obsidian and personal knowledge management, for beginners.' }, status: 'live' },
    { id: 'km-for-beginners', family: 'courses', name: 'Knowledge Management for Beginners', href: store('knowledge-management-for-beginners'), line: { en: 'A video course in nine modules, from the problems to your own system.' }, status: 'live' },
    { id: 'ai-master-prompt', family: 'courses', name: 'Knowii AI Master Prompt Workshop', href: store('ai-master-prompt'), line: { en: 'A workshop recording.' }, status: 'live' },
    { id: 'mcp-masterclass', family: 'courses', name: 'Knowii Model Context Protocol (MCP) Masterclass', href: store('model-context-protocol'), line: { en: 'A workshop recording.' }, status: 'live' },
    { id: 'clarity-101', family: 'courses', name: 'Knowii Clarity 101 Workshop', href: store('clarity-101'), line: { en: 'A workshop recording.' }, status: 'live' },
    { id: 'personal-organization-101', family: 'courses', name: 'Knowii Personal Organization 101', href: store('personal-organization-101'), line: { en: 'A workshop recording, for beginners.' }, status: 'live' },
    { id: 'journaling-deep-dive', family: 'courses', name: 'Journaling Deep Dive Workshop', href: store('journaling-deep-dive'), line: { en: 'A workshop recording.' }, status: 'live' },
    { id: 'knowii-learning-paths', family: 'courses', name: 'Knowii Learning Paths', href: 'https://learn.knowii.net', line: { en: 'The order in which to go through what you own. For customers and members.' }, status: 'live' },

    // Books.
    { id: 'obsidian-search-handbook', family: 'books', name: 'The Obsidian Search Handbook', href: store('obsidian-search-handbook'), line: { en: 'How to find any note in Obsidian. PDF and EPUB.' }, status: 'live' },
    { id: 'learn-typescript', family: 'books', name: 'Learn TypeScript by Building Web Applications', href: 'https://www.amazon.com/Learn-TypeScript-Building-Applications-understanding/dp/1789615860', line: { en: 'Published by Packt in 2019.' }, status: 'live' },
    {
        id: 'dev-concepts',
        family: 'books',
        name: 'Dev Concepts',
        href: 'https://dev-concepts.dev',
        line: { en: 'E-books on IT and software development, for junior developers.' },
        status: 'on-hold',
        units: 2,
        parts: [
            { name: 'Volume 1', href: store('dev-concepts-volume-01') },
            { name: 'Volume 2', href: store('dev-concepts-volume-02') }
        ]
    },

    // Sites.
    { id: 'dsebastien-net', family: 'sites', name: 'dsebastien.net', href: 'https://www.dsebastien.net', line: { en: 'My main site: articles, the newsletter and news.' }, status: 'live' },
    { id: 'notes-website', family: 'sites', name: 'notes.dsebastien.net', href: 'https://notes.dsebastien.net', line: { en: 'My public notes.' }, status: 'live' },
    { id: 'concepts-website', family: 'sites', name: 'concepts.dsebastien.net', href: 'https://concepts.dsebastien.net', line: { en: 'Concepts, mental models and frameworks.' }, status: 'live' },
    { id: 'tools-website', family: 'sites', name: 'tools.dsebastien.net', href: 'https://tools.dsebastien.net', line: { en: 'The tools, plugins and utilities that I built.' }, status: 'live' },
    { id: 'store', family: 'sites', name: 'store.dsebastien.net', href: 'https://www.store.dsebastien.net', line: { en: 'The store: it sells and delivers all my products.' }, status: 'live' },
    { id: 'obsidianstarterkit-com', family: 'sites', name: 'obsidianstarterkit.com', href: 'https://obsidianstarterkit.com', line: { en: 'The page of the Obsidian Starter Kit.' }, status: 'live' },
    { id: 'kmfb-com', family: 'sites', name: 'knowledge-management-for-beginners.com', href: 'https://knowledge-management-for-beginners.com', line: { en: 'The page of the course.' }, status: 'live' },
    { id: 'voice-ai-site', family: 'sites', name: 'voice-ai.knowii.net', href: 'https://voice-ai.knowii.net', line: { en: 'The page and the documentation of Knowii Voice AI.' }, status: 'live' },
    { id: 'pkm-wiki', family: 'sites', name: 'pkm-wiki.knowii.net', href: 'https://pkm-wiki.knowii.net', line: { en: 'A wiki about personal knowledge management.' }, status: 'live' },

    // Newsletter, with its cross-posts.
    { id: 'newsletter', family: 'newsletter', name: "DeveloPassion's Newsletter", href: 'https://www.dsebastien.net/newsletter/', line: { en: 'The newsletter, on my main site. Subscribe there, or in the footer of this page.' }, status: 'live' },
    { id: 'newsletter-linkedin', family: 'newsletter', name: 'The newsletter on LinkedIn', href: 'https://www.linkedin.com/newsletters/6981541322369200128', line: { en: 'The same issues, for LinkedIn readers.' }, status: 'live' },
    { id: 'pkm-journal', family: 'newsletter', name: 'PKM Journal', href: 'https://pkmjournal.com', line: { en: 'My publication on Medium.' }, status: 'on-hold' },
    { id: 'substack', family: 'newsletter', name: 'Substack', href: 'https://developassion.substack.com', line: { en: 'The newsletter on Substack.' }, status: 'on-hold' },
    { id: 'podcast', family: 'newsletter', name: "DeveloPassion's Podcast", href: 'https://developassion.substack.com/podcast', line: { en: 'My most popular articles, in audio.' }, status: 'on-hold', group: 'audio-video' },
    { id: 'youtube-channel', family: 'newsletter', name: 'YouTube channel', href: 'https://www.youtube.com/@dsebastien', line: { en: 'My channel on YouTube.' }, status: 'on-hold', group: 'audio-video' },
    { id: 'pkm-daily', family: 'newsletter', name: 'PKM Daily', href: 'https://x.com/PkmDaily', line: { en: 'News about personal knowledge management, on X.' }, status: 'on-hold', group: 'audio-video' },

    // Community.
    { id: 'knowii-community', family: 'community', name: 'Knowii Community', href: store('knowii-community'), line: { en: 'A community of practice for knowledge work and AI. It is the center of what I do.' }, status: 'live' },
    { id: 'subreddit', family: 'community', name: 'r/PersonalKnowledgeMgmt', href: 'https://www.reddit.com/r/PersonalKnowledgeMgmt/', line: { en: 'A subreddit about personal knowledge management.' }, status: 'on-hold' },

    // Plugins: from the Obsidian community list in a later step.
    { id: 'dataview-serializer', family: 'plugins', name: 'Dataview Serializer', href: plugin('obsidian-dataview-serializer'), line: { en: 'Writes the results of Dataview queries as Markdown.' }, status: 'live' },
    { id: 'update-time', family: 'plugins', name: 'Update Time', href: plugin('obsidian-update-time'), line: { en: 'Keeps the creation and update times of each note.' }, status: 'live' },
    { id: 'journal-bases', family: 'plugins', name: 'Journal Bases', href: plugin('obsidian-journal-base'), line: { en: 'Base views for journaling and periodic reviews.' }, status: 'live' },
    { id: 'life-tracker', family: 'plugins', name: 'Life Tracker', href: plugin('obsidian-life-tracker-base-view'), line: { en: 'Capture and visualize life data in Bases.' }, status: 'live' },
    { id: 'kanban-action-planner', family: 'plugins', name: 'Kanban Action Planner', href: plugin('obsidian-kanban-action-planner'), line: { en: 'Kanban boards and calendars in Bases.' }, status: 'live' },
    { id: 'graph-explorer', family: 'plugins', name: 'Graph Explorer Base View', href: plugin('obsidian-graph-explorer-base-view'), line: { en: 'An interactive graph as a Bases view.' }, status: 'live' },
    { id: 'bookshelf', family: 'plugins', name: 'Bookshelf Base', href: plugin('obsidian-bookshelf'), line: { en: 'A bookshelf view for Bases, with real covers.' }, status: 'live' },
    { id: 'time-machine', family: 'plugins', name: 'Time Machine', href: plugin('obsidian-time-machine'), line: { en: 'Browse, compare and restore snapshots of a note.' }, status: 'live' },
    { id: 'hidden-folders-access', family: 'plugins', name: 'Hidden Folders Access', href: plugin('obsidian-hidden-folders-access'), line: { en: 'Index hidden root folders such as .claude.' }, status: 'live' },
    { id: 'expander', family: 'plugins', name: 'Expander', href: plugin('obsidian-expander'), line: { en: 'Replace variables across the vault.' }, status: 'live' },
    { id: 'cli-rest', family: 'plugins', name: 'REST and MCP server', href: plugin('obsidian-cli-rest'), line: { en: 'Obsidian CLI commands as a local HTTP API and MCP server.' }, status: 'live' },
    { id: 'ard-server', family: 'plugins', name: 'Agentic Resource Discovery Server', href: plugin('obsidian-agentic-resource-discovery-server'), line: { en: 'Serves AI skills and tools to agents.' }, status: 'live' },
    { id: 'ai-editors', family: 'plugins', name: 'AI Editors', href: plugin('obsidian-ai-editor'), line: { en: 'AI editors and panels to review and draft notes.' }, status: 'live' },
    { id: 'transcriber', family: 'plugins', name: 'Transcriber', href: plugin('obsidian-transcriber'), line: { en: 'Images to Markdown with local vision models.' }, status: 'live' },
    { id: 'replicate', family: 'plugins', name: 'Replicate', href: plugin('obsidian-replicate'), line: { en: 'AI image generation through Replicate.' }, status: 'live' },
    { id: 'typefully', family: 'plugins', name: 'Typefully', href: plugin('obsidian-typefully'), line: { en: 'Social posts through Typefully.' }, status: 'live' },
    { id: 'ghost-publish', family: 'plugins', name: 'Ghost Publish', href: plugin('obsidian-ghost-publish'), line: { en: 'Publish notes to a Ghost blog.' }, status: 'live' },
    { id: 'book-exporter', family: 'plugins', name: 'Book Exporter', href: plugin('obsidian-book-exporter'), line: { en: 'Export books to EPUB and PDF.' }, status: 'live' },
    { id: 'remarkable-sync', family: 'plugins', name: 'Remarkable Synchronizer', href: plugin('obsidian-remarkable-sync'), line: { en: 'Sync reMarkable notebook pages as images.' }, status: 'live' },
    { id: 'music-practice', family: 'plugins', name: 'Music Practice', href: plugin('obsidian-music-practice'), line: { en: 'A practice log and session plans for instruments.' }, status: 'live' },
    { id: 'note-village', family: 'plugins', name: 'Note Village', href: plugin('obsidian-note-village'), line: { en: 'A pixel-art village where notes become villagers.' }, status: 'live' },
    { id: 'knowii-community-plugin', family: 'plugins', name: 'Knowii Community', href: 'https://github.com/knowii-oss/obsidian-knowii-community', line: { en: 'The Knowii Community inside your vault.' }, status: 'live' },

    // Open source: a selection, no generated list.
    { id: 'typedmark', family: 'open-source', name: 'TypedMark', href: 'https://github.com/DeveloPassion/TypedMark', line: { en: 'An open specification for typed Markdown note systems.' }, status: 'live' },
    { id: 'ai-wiki-template', family: 'open-source', name: 'AI Wiki Template', href: 'https://github.com/dsebastien/ai-wiki-template', line: { en: 'A static-site template for cross-linked Markdown wikis.' }, status: 'live' },
    { id: 'claude-code-clean-commits', family: 'open-source', name: 'Claude Code Clean Commits', href: 'https://github.com/dsebastien/claude-code-clean-commits', line: { en: 'A Claude Code plugin that groups changes into clean commits.' }, status: 'live' },
    { id: 'claude-epic-status-line', family: 'open-source', name: 'Claude Epic Status Line', href: 'https://github.com/dsebastien/claude-epic-status-line', line: { en: 'A status line for Claude Code.' }, status: 'live' },
    { id: 'ai-session-replay', family: 'open-source', name: 'AI Session Replay', href: 'https://github.com/dsebastien/ai-session-replay', line: { en: 'An app to index and review AI coding sessions.' }, status: 'live' },
    { id: 'github-radar', family: 'open-source', name: 'GitHub Radar', href: 'https://github.com/dsebastien/github-radar', line: { en: 'Keep open issues and pull requests on your radar.' }, status: 'live' },
    { id: 'music-notation', family: 'open-source', name: 'Music Notation', href: 'https://github.com/dsebastien/music-notation', line: { en: 'Chord diagrams and tabs as SVG, from text.' }, status: 'live' },
    { id: 'notes-website-source', family: 'open-source', name: 'Notes website', href: 'https://github.com/dsebastien/dsebastien-website', line: { en: 'The source of my public notes site.' }, status: 'live' }
]

/** The items of a family, in the order of this file. */
export function itemsOf(family: FamilyId): readonly Item[] {
    return ITEMS.filter((item) => item.family === family)
}

/** The number of things in a family, from its items (an item counts its `units`). */
export function itemCount(family: FamilyId): number {
    return itemsOf(family).reduce((sum, item) => sum + (item.units ?? 1), 0)
}

/** The store: where all my products are sold. */
export const CATALOG_STORE = 'https://www.store.dsebastien.net'
