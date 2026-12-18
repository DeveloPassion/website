// The labels of the files for agents (`src/agents/`), in each language:
// `/llms.txt`, the Markdown form of the pages and the answers of `/mcp`.
// The pages do not show these texts. Names, links and numbers come from the
// data files. `{name}` marks a value that the code puts in.

import type { Lang } from '../i18n/lang.ts'

const en = {
    /** The mark of a number or a line that the owner has not confirmed yet. */
    notConfirmed: 'not confirmed',
    llms: {
        /** The language of a group of sections. */
        language: 'English',
        intro: 'This index lists the pages of developassion.be in English, then in French. Each page has a Markdown form: the page path plus index.md, or the page itself with the header Accept: text/markdown.',
        sections: {
            pages: 'Pages',
            services: 'Services',
            make: 'What I make',
            contact: 'Contact',
            profiles: 'Official profiles',
            agents: 'For AI agents'
        },
        formats: 'Formats: {formats}.',
        email: 'Write to me',
        book: 'Book a {minutes}-minute call',
        agents: {
            mcp: 'MCP endpoint (Streamable HTTP, read-only, no sign-in): who I am, the services, the catalog, the media kit, the contact links and the pages',
            serverCard: 'The server card of the MCP endpoint',
            apiCatalog: 'The API catalog (RFC 9727)',
            sitemap: 'The sitemap, with both languages'
        }
    },
    markdown: {
        /** The line under the title of a Markdown form: where the page lives. */
        source: 'Markdown form of {url}',
        /** The link to the same page in the other language. */
        other: 'In French: {url}'
    }
}

export type AgentsCopy = typeof en

const fr: AgentsCopy = {
    notConfirmed: 'non confirmé',
    llms: {
        language: 'français',
        intro: "Cet index liste les pages de developassion.be en anglais, puis en français. Chaque page existe aussi en Markdown\u202F: le chemin de la page suivi de index.md, ou la page elle-même avec l'en-tête Accept\u202F: text/markdown.",
        sections: {
            pages: 'Pages',
            services: 'Services',
            make: 'Ce que je crée',
            contact: 'Contact',
            profiles: 'Profils officiels',
            agents: 'Pour les agents IA'
        },
        formats: 'Formats\u202F: {formats}.',
        email: "M'écrire",
        book: 'Réserver un appel de {minutes} minutes',
        agents: {
            mcp: "Point d'accès MCP (Streamable HTTP, lecture seule, sans connexion)\u202F: qui je suis, les services, le catalogue, le kit presse, les liens de contact et les pages",
            serverCard: "La fiche du serveur MCP (server card)",
            apiCatalog: "Le catalogue d'API (RFC 9727)",
            sitemap: 'Le plan du site, dans les deux langues'
        }
    },
    markdown: {
        source: 'Version Markdown de {url}',
        other: 'En anglais\u202F: {url}'
    }
}

export const AGENTS_COPY: Readonly<Record<Lang, AgentsCopy>> = { en, fr }
