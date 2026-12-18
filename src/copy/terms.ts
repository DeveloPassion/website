// The copy of the Terms page, in each language (`documentation/copy/terms.*.md`).
// The binding text is the French PDF files of `src/data/legal.ts`.
// `{name}` is the French name of the terms ("Conditions générales"), marked as
// French on the English page; `{date}` is the day a version took effect.

import type { Lang } from '../i18n/lang.ts'

const en = {
    head: {
        eyebrow: 'Terms and conditions',
        title: 'Terms and conditions ({name})',
        lead: 'The binding text is in French.'
    },
    current: {
        title: '{name}, version {version}',
        tag: 'Current',
        text: 'Since {date}. PDF, in French.',
        link: 'Open version {version} (PDF)'
    },
    previous: {
        title: '{name}, version {version}',
        tag: 'Previous',
        text: 'The previous version. PDF, in French.',
        link: 'Open version {version} (PDF)'
    }
}

export type TermsCopy = typeof en

const fr: TermsCopy = {
    head: {
        eyebrow: 'Conditions générales',
        title: '{name}',
        lead: 'Seul le texte en français fait foi.'
    },
    current: {
        title: '{name}, version {version}',
        tag: 'En vigueur',
        text: 'Depuis le {date}. PDF, en français.',
        link: 'Ouvrir la version {version} (PDF)'
    },
    previous: {
        title: '{name}, version {version}',
        tag: 'Précédente',
        text: 'La version précédente. PDF, en français.',
        link: 'Ouvrir la version {version} (PDF)'
    }
}

export const TERMS_COPY: Readonly<Record<Lang, TermsCopy>> = { en, fr }
