// The copy of the Legal page, in each language (`documentation/copy/legal.*.md`).
// The company details come from `src/data/legal.ts` and `src/data/contact.ts`;
// the court of the register is still a marker there.

import type { Lang } from '../i18n/lang.ts'

const en = {
    head: {
        eyebrow: 'Legal',
        title: 'Who the company is',
        lead: 'DeveloPassion is my company. It signs the contracts and sends the invoices.'
    },
    identity: {
        title: 'Company details',
        name: 'Company name',
        form: 'Legal form',
        office: 'Registered office',
        companyNumber: 'Company number',
        vat: 'VAT number',
        register: 'Register of legal persons',
        email: 'Email'
    },
    more: {
        title: 'More',
        privacy: { title: 'Privacy policy', text: 'What this site collects, and why' },
        terms: { title: 'Terms and conditions', text: 'The binding text, in French' },
        accessibility: { title: 'Accessibility statement', text: 'The target, and how to report a problem' }
    }
}

export type LegalCopy = typeof en

const fr: LegalCopy = {
    head: {
        eyebrow: 'Mentions légales',
        title: "L'identité de l'entreprise",
        lead: "DeveloPassion est mon entreprise. C'est elle qui signe les contrats et envoie les factures."
    },
    identity: {
        title: "Données de l'entreprise",
        name: 'Dénomination',
        form: 'Forme juridique',
        office: 'Siège social',
        companyNumber: "Numéro d'entreprise",
        vat: 'Numéro de TVA',
        register: 'Registre des personnes morales',
        email: 'E-mail'
    },
    more: {
        title: 'Voir aussi',
        privacy: { title: 'Politique de confidentialité', text: 'Ce que ce site collecte, et pourquoi' },
        terms: { title: 'Conditions générales', text: 'Le texte qui fait foi, en français' },
        accessibility: { title: "Déclaration d'accessibilité", text: "L'objectif, et comment signaler un problème" }
    }
}

export const LEGAL_COPY: Readonly<Record<Lang, LegalCopy>> = { en, fr }
