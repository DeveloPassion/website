// The entries of the customer support page, and the customer portal that
// comes soon (no link until it opens: `live: false`).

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
    /** The links of the entry. The entry "person" links to the address of `contact`. */
    readonly links: readonly SupportLink[]
}

export const LEARNING_PATHS = 'https://learn.knowii.net'

export const SUPPORT: readonly SupportEntry[] = [
    {
        id: 'files',
        tag: { en: 'My files', fr: 'Mes fichiers' },
        title: { en: 'Where are my files?', fr: 'Où sont mes fichiers ?' },
        text: {
            en: 'Your files come by email right after the purchase. They also stay in your Gumroad library, where you can download them again.',
            fr: "Vos fichiers arrivent par e-mail juste après l'achat. Ils restent aussi dans votre bibliothèque Gumroad, où vous pouvez les télécharger à nouveau."
        },
        links: [
            {
                label: { en: 'Open the Gumroad library', fr: 'Ouvrir la bibliothèque Gumroad' },
                href: 'https://developassion.gumroad.com/'
            }
        ]
    },
    {
        id: 'start',
        tag: { en: 'First steps', fr: 'Premiers pas' },
        title: { en: 'How do I start?', fr: 'Par où commencer ?' },
        text: {
            en: 'Knowii Learning Paths gives you the order in which to go through what you own. Its help page answers the common questions.',
            fr: "Knowii Learning Paths vous donne l'ordre dans lequel parcourir ce que vous possédez. Sa page d'aide répond aux questions fréquentes."
        },
        links: [
            { label: { en: 'learn.knowii.net', fr: 'learn.knowii.net' }, href: LEARNING_PATHS },
            { label: { en: 'The help page', fr: "La page d'aide" }, href: `${LEARNING_PATHS}/help` }
        ]
    },
    {
        id: 'member',
        tag: { en: 'Members', fr: 'Membres' },
        title: { en: 'I am a Knowii member', fr: 'Je suis membre de Knowii' },
        text: {
            en: 'The Knowii Community is the place to ask your questions and to get help from me and from the other members.',
            fr: "La Knowii Community est l'endroit où poser vos questions et recevoir de l'aide, de ma part et de celle des autres membres."
        },
        links: [
            {
                label: { en: 'Go to the community', fr: 'Aller à la communauté' },
                href: 'https://www.knowii.net'
            }
        ]
    },
    {
        id: 'person',
        tag: { en: 'A person', fr: 'Une personne' },
        title: { en: 'I need a person', fr: "J'ai besoin d'une personne" },
        text: {
            en: 'Write to me. Say what you bought and what goes wrong, and add the email address of your purchase.',
            fr: "Écrivez-moi. Dites ce que vous avez acheté et ce qui ne va pas, et ajoutez l'adresse e-mail de votre achat."
        },
        links: []
    }
]

/** The customer portal. The monthly check sets `live` on the day it opens. */
export const PORTAL = {
    name: 'my.knowii.net',
    href: 'https://my.knowii.net',
    live: false,
    text: {
        en: 'my.knowii.net, the customer portal, with your downloads and your subscriptions in one place.',
        fr: 'my.knowii.net, le portail client, avec vos téléchargements et vos abonnements au même endroit.'
    }
} as const satisfies { name: string; href: string; live: boolean; text: Text }
