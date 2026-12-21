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
        text: 'Since {date}. In French, as a PDF and as a web page.',
        link: 'Open version {version} (PDF)',
        page: 'Read version {version} as a web page (in French)'
    },
    previous: {
        title: '{name}, version {version}',
        tag: 'Previous',
        text: 'The previous version. PDF, in French.',
        link: 'Open version {version} (PDF)'
    },
    // Only the French page shows the text of the terms: the English labels are
    // never shown, they keep the two dictionaries the same.
    text: {
        title: 'Text of version {version}',
        lead: 'This text is the PDF of version {version}, word for word. The French text is the binding one.'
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
        text: 'Depuis le {date}. En français, en PDF et sur cette page.',
        link: 'Ouvrir la version {version} (PDF)',
        page: 'Lire la version {version} sur cette page'
    },
    previous: {
        title: '{name}, version {version}',
        tag: 'Précédente',
        text: 'La version précédente. PDF, en français.',
        link: 'Ouvrir la version {version} (PDF)'
    },
    text: {
        title: 'Texte de la version {version}',
        lead: 'Ce texte reprend mot pour mot le PDF de la version {version}. Le texte en français fait foi.'
    }
}

export const TERMS_COPY: Readonly<Record<Lang, TermsCopy>> = { en, fr }
