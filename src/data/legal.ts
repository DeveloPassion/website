// Who the company is. The legal page and the structured data of the
// organisation read this file.

import type { Text } from '../i18n/lang.ts'
import { need, type Need } from '../lib/need.ts'

export interface Legal {
    readonly name: string
    readonly form: string
    readonly formLong: Text
    readonly office: {
        readonly street: string
        readonly postcode: string
        readonly city: string
        readonly country: Text
    }
    readonly companyNumber: string
    readonly vatNumber: string
    /** The register of legal persons (RPM): the court of the seat. A marker until checked against the official register. */
    readonly register: { readonly name: string; readonly court: string | Need }
}

export const LEGAL: Legal = {
    name: 'DeveloPassion',
    form: 'SRL',
    formLong: {
        en: 'SRL (private limited company, Belgium)',
        fr: 'SRL (société à responsabilité limitée, Belgique)'
    },
    office: {
        street: 'Route de Mons 126',
        postcode: '7130',
        city: 'Binche',
        country: { en: 'Belgium', fr: 'Belgique' }
    },
    companyNumber: '0717.561.755',
    vatNumber: 'BE 0717 561 755',
    register: { name: 'RPM', court: need('legal', 'court of the seat') }
}

/** A version of the terms: a PDF file in French, at a fixed URL (linked from invoices). */
export interface TermsVersion {
    readonly version: number
    readonly file: string
    /** The day the version took effect (`YYYY-MM-DD`), when it is known. */
    readonly since?: string
    readonly current: boolean
}

/** The terms, the current version first. The files keep their bytes (`tests/fixed-files.spec.ts`). */
export const TERMS: readonly TermsVersion[] = [
    { version: 2, file: '/ConditionsGeneralesDeveloPassionV2.pdf', since: '2023-09-29', current: true },
    { version: 1, file: '/ConditionsGeneralesDeveloPassionV1.pdf', current: false }
]

/** The French name of the terms. It stays in French on the English page. */
export const TERMS_NAME = 'Conditions générales'
