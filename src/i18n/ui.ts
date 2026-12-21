// The labels of the shared parts (header, phone menu, footer, controls,
// command palette) in each language: the final copy of
// `documentation/copy/shell.*.md`. The French dictionary has the type of the
// English one, so the compiler refuses a missing or an extra key; the data
// check and the tests compare the keys too. `{name}` marks a value that the
// code puts in. Names, links and numbers come from the data files.

import type { Lang } from './lang.ts'

const en = {
    skip: 'Skip to content',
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
        testimonials: 'Testimonials',
        support: 'Support',
        legal: 'Legal',
        privacy: 'Privacy policy',
        accessibility: 'Accessibility',
        terms: 'Terms'
    },
    controls: {
        search: 'Search',
        searchShortcut: 'Ctrl K',
        searchShortcutApple: '⌘ K',
        menu: 'Menu',
        theme: 'Theme',
        toLight: 'Switch to light mode',
        toDark: 'Switch to dark mode',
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
        line: 'DeveloPassion is my company: AI adoption, knowledge management, and Knowii, my family of products.',
        newsletter: {
            label: 'Get my newsletter',
            placeholder: 'you@example.com',
            button: 'Subscribe',
            hint: 'More than {count} people read it. No spam.',
            sending: 'Sending…',
            sent: 'Almost done: check your inbox to confirm.',
            already: 'You already get it. Thank you!',
            invalid: 'Enter a valid email address.',
            error: 'That did not work. Try again in a moment.'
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
            agents: 'For AI agents',
            now: "What I'm doing now",
            sponsor: 'Sponsor my open source work'
        }
    },
    /** The command palette (`src/palette/`). */
    palette: {
        label: 'Search',
        input: 'Search pages, products and links',
        list: 'Search',
        result: 'result',
        results: 'results',
        empty: 'No match. Try another word.',
        keys: {
            moveKey: '↑↓',
            move: 'to move',
            openKey: 'Enter',
            open: 'to open',
            closeKey: 'Esc',
            close: 'to close'
        },
        groups: {
            pages: 'Pages',
            work: 'Work with me',
            services: 'Services',
            make: 'What I make',
            profiles: 'Profiles',
            actions: 'Actions'
        },
        doors: {
            'feature-me': 'Feature me',
            'sponsor-or-deal': 'Sponsor me or make a deal',
            partner: 'Partner with me'
        },
        families: {
            products: 'Products',
            'free-resources': 'Free resources',
            courses: 'Courses',
            books: 'Books',
            sites: 'Sites',
            newsletter: 'Newsletter',
            community: 'Community',
            plugins: 'Obsidian plugins',
            'open-source': 'Open source'
        },
        actions: {
            write: 'Write to me',
            book: 'Book a call',
            bookHint: '{minutes} minutes',
            language: 'Lire ce site en français',
            languageHint: 'FR',
            theme: 'Switch the theme',
            themeHint: 'Aurora or Signal'
        }
    },
    placeholder: 'This page comes in a later step of the new site. Until then, write to me.'
}

export type UiLabels = typeof en

const fr: UiLabels = {
    skip: 'Aller au contenu',
    nav: {
        label: 'Navigation principale',
        'work-with-me': 'Travailler avec moi',
        services: 'Services',
        'what-i-make': 'Ce que je crée',
        about: 'À propos',
        contact: 'Contact'
    },
    pages: {
        home: 'Accueil',
        'media-kit': 'Kit presse',
        testimonials: 'Témoignages',
        support: 'Assistance',
        legal: 'Mentions légales',
        privacy: 'Politique de confidentialité',
        accessibility: 'Accessibilité',
        terms: 'Conditions générales'
    },
    controls: {
        search: 'Rechercher',
        searchShortcut: 'Ctrl K',
        searchShortcutApple: '⌘ K',
        menu: 'Menu',
        theme: 'Thème',
        toLight: 'Passer en mode clair',
        toDark: 'Passer en mode sombre',
        language: 'Langue'
    },
    actions: {
        write: 'Écrivez-moi',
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
        line: "DeveloPassion est mon entreprise : adoption de l'IA, gestion des connaissances, et Knowii, ma famille de produits.",
        newsletter: {
            label: 'Recevoir ma newsletter (en anglais)',
            placeholder: 'vous@exemple.com',
            button: "S'abonner",
            hint: 'Plus de {count} personnes la lisent. Pas de spam.',
            sending: 'Envoi en cours…',
            sent: 'Presque fini : confirmez dans votre boîte mail.',
            already: 'Vous la recevez déjà. Merci !',
            invalid: 'Saisissez une adresse e-mail valide.',
            error: "L'envoi n'a pas abouti. Réessayez dans un instant."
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
            agents: 'Pour les agents IA',
            now: 'Ce que je fais en ce moment',
            sponsor: 'Soutenir mon travail open source'
        }
    },
    palette: {
        label: 'Rechercher',
        input: 'Rechercher des pages, des produits et des liens',
        list: 'Rechercher',
        result: 'résultat',
        results: 'résultats',
        empty: 'Aucun résultat. Essayez un autre mot.',
        keys: {
            moveKey: '↑↓',
            move: 'pour se déplacer',
            openKey: 'Entrée',
            open: 'pour ouvrir',
            closeKey: 'Échap',
            close: 'pour fermer'
        },
        groups: {
            pages: 'Pages',
            work: 'Travailler avec moi',
            services: 'Services',
            make: 'Ce que je crée',
            profiles: 'Profils',
            actions: 'Actions'
        },
        doors: {
            'feature-me': "M'inviter",
            'sponsor-or-deal': 'Me sponsoriser ou proposer un partenariat',
            partner: 'Collaborer avec moi'
        },
        families: {
            products: 'Produits',
            'free-resources': 'Ressources gratuites',
            courses: 'Cours',
            books: 'Livres',
            sites: 'Sites',
            newsletter: 'Newsletter',
            community: 'Communauté',
            plugins: 'Plugins Obsidian',
            'open-source': 'Open source'
        },
        actions: {
            write: "M'écrire",
            book: 'Réserver un appel',
            bookHint: '{minutes} minutes',
            language: 'Read this site in English',
            languageHint: 'EN',
            theme: 'Changer de thème',
            themeHint: 'Aurora ou Signal'
        }
    },
    placeholder: 'Cette page arrive dans une prochaine étape du nouveau site. En attendant, écrivez-moi.'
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
