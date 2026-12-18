// How to reach me. The address shows on every page (in the footer). The alias
// works but is never shown.

export interface Contact {
    readonly email: string
    readonly alias: string
    readonly security: string
    readonly booking: { readonly href: string; readonly minutes: number }
}

export const CONTACT: Contact = {
    email: 'sebastien@developassion.be',
    alias: 'contact@developassion.be',
    security: 'security@developassion.be',
    booking: { href: 'https://calendly.com/developassion/60-minute-meeting', minutes: 60 }
}
