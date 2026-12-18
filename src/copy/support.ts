// The copy of the Support page, in each language: the final text of
// `documentation/copy/support.*.md`. The four entries and the customer
// portal come from `support`, the address from `contact`.

import type { Lang } from '../i18n/lang.ts'
import { fillCopy } from './data-marks.ts'

const en = {
    head: {
        eyebrow: 'Customer support',
        title: 'You bought something from me. Here is where to go.',
        lead: '{supportCount} entries. Pick the one that matches your question.'
    },
    portal: {
        label: 'Coming soon:'
    },
    invoices: {
        text: 'An invoice question? The terms and the company details are here.',
        terms: 'Terms',
        legal: 'Legal'
    }
}

export type SupportCopy = typeof en

const fr: SupportCopy = {
    head: {
        eyebrow: 'Assistance client',
        title: 'Vous êtes client. Voici où aller.',
        lead: '{supportCount} entrées. Choisissez celle qui correspond à votre question.'
    },
    portal: {
        label: 'Bientôt :'
    },
    invoices: {
        text: 'Une question sur une facture ? Les conditions générales et les informations sur l\'entreprise sont ici.',
        terms: 'Conditions générales',
        legal: 'Mentions légales'
    }
}

export const SUPPORT_COPY: Readonly<Record<Lang, SupportCopy>> = fillCopy({ en, fr })
