// The entries of the customer support page, and the customer portal. The
// portal is switched off (`live: false`) until it opens: until then no page
// and no file for agents names it. `confirmed: false` marks a text that is
// not confirmed yet: the entry still shows, and `bun run blockers` lists it.

import type { Text } from '../i18n/lang.ts'

export interface SupportLink {
    readonly label: Text
    readonly href: string
}

export interface SupportEntry {
    readonly id: 'files' | 'start' | 'member' | 'person'
    readonly tag: Text
    readonly title: Text
    readonly text: Text
    readonly confirmed: boolean
    /** The links of the entry. The entry "person" links to the address of `contact`. */
    readonly links: readonly SupportLink[]
}

export const LEARNING_PATHS = 'https://learn.knowii.net'

export const SUPPORT: readonly SupportEntry[] = [
    {
        id: 'files',
        tag: { en: 'My files', fr: 'Mes fichiers' },
        title: { en: 'Where are my files?', fr: 'Où sont mes fichiers ?' },
        text: {
            en: "Your files come by email right after the purchase and stay in your Gumroad library, where you can download them again. If you can't find the email, write to me with the email address you used for the purchase. Your online guides and courses are on Knowii Learning Paths.",
            fr: "Vos fichiers arrivent par e-mail juste après l'achat et restent dans votre bibliothèque Gumroad, où vous pouvez les télécharger à nouveau. Si vous ne trouvez pas l'e-mail, écrivez-moi en indiquant l'adresse e-mail utilisée pour l'achat. Vos guides et vos cours en ligne sont sur Knowii Learning Paths."
        },
        confirmed: true,
        links: [
            {
                label: { en: 'Open your Gumroad library', fr: 'Ouvrir votre bibliothèque Gumroad' },
                href: 'https://gumroad.com/library'
            },
            { label: { en: 'learn.knowii.net', fr: 'learn.knowii.net' }, href: LEARNING_PATHS }
        ]
    },
    {
        id: 'start',
        tag: { en: 'First steps', fr: 'Premiers pas' },
        title: { en: 'How do I start?', fr: 'Par où commencer ?' },
        text: {
            en: 'Knowii Learning Paths shows you in which order to go through what you bought. Its help page answers the common questions.',
            fr: "Knowii Learning Paths vous indique dans quel ordre parcourir ce que vous avez acheté. Sa page d'aide répond aux questions fréquentes."
        },
        confirmed: true,
        links: [
            { label: { en: 'learn.knowii.net', fr: 'learn.knowii.net' }, href: LEARNING_PATHS },
            { label: { en: 'The help page', fr: "La page d'aide" }, href: `${LEARNING_PATHS}/help` }
        ]
    },
    {
        id: 'member',
        tag: { en: 'Members', fr: 'Membres' },
        title: { en: "I'm a Knowii member", fr: 'Je suis membre de Knowii' },
        text: {
            en: 'Ask your questions in the Knowii Community. I answer there, and so do the other members.',
            fr: "Posez vos questions dans la Knowii Community. J'y réponds, et les autres membres aussi."
        },
        confirmed: true,
        links: [
            {
                label: { en: 'Go to the community', fr: 'Aller dans la communauté' },
                href: 'https://www.knowii.net'
            }
        ]
    },
    {
        id: 'person',
        tag: { en: 'A person', fr: 'Une personne' },
        title: { en: 'I need a person', fr: "Je veux parler à quelqu'un" },
        text: {
            en: 'Write to me. Tell me what you bought, what goes wrong, and the email address you used for the purchase.',
            fr: "Écrivez-moi. Dites-moi ce que vous avez acheté, ce qui ne va pas, et l'adresse e-mail utilisée pour l'achat."
        },
        confirmed: true,
        links: []
    }
]

export interface Portal {
    readonly name: string
    readonly href: string
    /** `false` until the portal opens: then nothing names it. */
    readonly live: boolean
    /** The line of the link, once the portal is open. */
    readonly text: Text
}

/** The customer portal. Set `live` to `true` on the day it opens. */
export const PORTAL: Portal = {
    name: 'my.knowii.net',
    href: 'https://my.knowii.net',
    live: false,
    text: {
        en: 'my.knowii.net, the customer portal, with your downloads and your subscriptions in one place.',
        fr: 'my.knowii.net, le portail client, avec vos téléchargements et vos abonnements au même endroit.'
    }
}

/** The portal when it is open, `undefined` before: the page, the Markdown form and `/mcp` read it here. */
export function openPortal(portal: Portal = PORTAL): Portal | undefined {
    return portal.live ? portal : undefined
}
