// Who the company is. The legal page and the structured data of the
// organisation read this file.

import type { Text } from '../i18n/lang.ts'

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
    /** The register of legal persons (RPM) and its court. `null` until checked against the official register. */
    readonly register: string | null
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
    register: null
}
