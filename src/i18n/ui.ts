// The labels of the shared parts (header, footer, controls) in each
// language. The French dictionary has the type of the English one, so the
// compiler refuses a missing or an extra key; the data check and the tests
// compare the keys too. `{name}` marks a value that the code puts in.

import type { Lang } from './lang.ts'

const en = {
    skip: 'Skip to the content',
    nav: {
        label: 'Main',
        'work-with-me': 'Work with me',
        services: 'Services',
        'what-i-make': 'What I make',
        about: 'About',
        contact: 'Contact'
    },
    pages: {
        home: 'Home',
        'media-kit': 'Media kit',
        support: 'Support',
        legal: 'Legal',
        privacy: 'Privacy policy',
        accessibility: 'Accessibility',
        terms: 'Terms'
    },
    controls: {
        search: 'Search',
        searchShortcut: 'Ctrl K',
        menu: 'Menu',
        theme: 'Theme',
        toLight: 'Switch to the light mode',
        toDark: 'Switch to the dark mode',
        language: 'Language'
    },
    actions: {
        write: 'Write to me',
        book: 'Book a call'
    },
    period: {
        since: 'since {from}',
        range: '{from} to {to}'
    },
    marks: {
        inEnglish: 'In English',
        inFrench: 'In French'
    },
    footer: {
        label: 'Footer',
        profiles: 'Profiles',
        line: 'The company of Sébastien Dubois: AI adoption, knowledge management, and the Knowii family of products.',
        newsletter: {
            label: 'Get my newsletter',
            placeholder: 'you@example.com',
            button: 'Subscribe',
            hint: 'More than {count} people get it by email. No spam.'
        },
        groups: {
            site: 'This site',
            customers: 'Customers',
            company: 'Company',
            elsewhere: 'Elsewhere'
        },
        links: {
            learningPaths: 'Learning paths',
            store: 'Store',
            now: 'What I do now',
            sponsor: 'Sponsor my open source work'
        }
    },
    placeholder: 'This page comes in a later step of the new site. Until then, write to me.'
}

export type UiLabels = typeof en

const fr: UiLabels = {
    skip: 'Aller au contenu',
    nav: {
        label: 'Principale',
        'work-with-me': 'Travailler avec moi',
        services: 'Services',
        'what-i-make': 'Ce que je crée',
        about: 'À propos',
        contact: 'Contact'
    },
    pages: {
        home: 'Accueil',
        'media-kit': 'Kit presse',
        support: 'Assistance',
        legal: 'Mentions légales',
        privacy: 'Politique de confidentialité',
        accessibility: 'Accessibilité',
        terms: 'Conditions générales'
    },
    controls: {
        search: 'Rechercher',
        searchShortcut: 'Ctrl K',
        menu: 'Menu',
        theme: 'Thème',
        toLight: 'Passer en mode clair',
        toDark: 'Passer en mode sombre',
        language: 'Langue'
    },
    actions: {
        write: "M'écrire",
        book: 'Réserver un appel'
    },
    period: {
        since: 'depuis {from}',
        range: 'de {from} à {to}'
    },
    marks: {
        inEnglish: 'En anglais',
        inFrench: 'En français'
    },
    footer: {
        label: 'Pied de page',
        profiles: 'Profils',
        line: "L'entreprise de Sébastien Dubois : adoption de l'IA, gestion des connaissances et la famille de produits Knowii.",
        newsletter: {
            label: 'Recevoir ma newsletter (en anglais)',
            placeholder: 'vous@exemple.com',
            button: "S'abonner",
            hint: 'Plus de {count} personnes la reçoivent par e-mail. Pas de spam.'
        },
        groups: {
            site: 'Ce site',
            customers: 'Clients',
            company: 'Entreprise',
            elsewhere: 'Ailleurs'
        },
        links: {
            learningPaths: "Parcours d'apprentissage",
            store: 'Boutique',
            now: 'Ce que je fais en ce moment',
            sponsor: 'Soutenir mon travail open source'
        }
    },
    placeholder: "Cette page arrive dans une prochaine étape du nouveau site. En attendant, écrivez-moi."
}

export const UI: Readonly<Record<Lang, UiLabels>> = { en, fr }

/** A text with its `{name}` marks filled. */
export function fill(text: string, values: Readonly<Record<string, string | number>>): string {
    return text.replace(/\{(\w+)\}/gu, (mark, name: string) => {
        const value = values[name]
        if (value === undefined) {
            throw new Error(`No value for ${mark} in "${text}"`)
        }
        return String(value)
    })
}
