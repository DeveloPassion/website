// The copy of the not found page, in each language: the final text of
// `documentation/copy/not-found.*.md`.

import type { Lang } from '../i18n/lang.ts'

const en = {
    title: 'Page not found',
    /** Shown large, hidden from screen readers. */
    code: '404',
    heading: 'This page does not exist',
    lead: 'The address is wrong, or the page moved. These links take you back.',
    actions: {
        home: 'Home',
        work: 'Work with me',
        make: 'What I make',
        contact: 'Contact'
    },
    search: {
        text: 'Looking for something else? Search the pages, the products and the links.',
        button: 'Search this site'
    }
}

export type NotFoundCopy = typeof en

const fr: NotFoundCopy = {
    title: 'Page introuvable',
    code: '404',
    heading: "Cette page n'existe pas",
    lead: "L'adresse est fausse, ou la page a changé de place. Ces liens vous ramènent sur le site.",
    actions: {
        home: 'Accueil',
        work: 'Travailler avec moi',
        make: 'Ce que je crée',
        contact: 'Contact'
    },
    search: {
        text: 'Vous cherchez autre chose ? Fouillez les pages, les produits et les liens.',
        button: 'Rechercher sur ce site'
    }
}

export const NOT_FOUND_COPY: Readonly<Record<Lang, NotFoundCopy>> = { en, fr }
