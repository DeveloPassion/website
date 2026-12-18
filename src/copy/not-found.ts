// The copy of the not found page, in each language. Draft text of the mockups.

import type { Lang } from '../i18n/lang.ts'

const en = {
    title: 'Page not found',
    eyebrow: '404',
    heading: 'This page does not exist',
    lead: 'The address is wrong, or the page moved. One of these gets you back on track.'
}

export type NotFoundCopy = typeof en

const fr: NotFoundCopy = {
    title: 'Page introuvable',
    eyebrow: '404',
    heading: "Cette page n'existe pas",
    lead: "L'adresse est fausse, ou la page a changé de place. L'un de ces liens vous remet sur la bonne voie."
}

export const NOT_FOUND_COPY: Readonly<Record<Lang, NotFoundCopy>> = { en, fr }
