// The copy of the Privacy policy page, in each language
// (`documentation/copy/privacy.*.md`). A fact that is still missing is a
// marker made with `need()`: the page shows it, and `bun run blockers` lists
// it. The markers stay in English in both languages. `{name}` marks a link
// that the page puts in.

import type { Lang } from '../i18n/lang.ts'
import { need } from '../lib/need.ts'

const NEED = {
    newsletter: need('privacy', 'the service that receives the address and sends the newsletter'),
    logs: need('privacy', 'what the logs hold and how long they stay'),
    basis: need('privacy', 'the legal basis of each purpose'),
    processors: need('privacy', 'the list of processors (hosting, newsletter, analytics), each with its country'),
    retention: need('privacy', 'the retention period of each kind of data'),
    rights: need('privacy', 'the full list of rights and the authority for complaints, after the legal review'),
    updated: need('privacy', 'date of the last update')
}

const en = {
    head: {
        eyebrow: 'Privacy policy',
        title: 'What this site collects, and why',
        lead: 'This site collects very little. This page lists each piece of data, where it goes and how long it stays.'
    },
    responsible: {
        title: 'Who is responsible',
        p1: 'DeveloPassion SRL, my company, in Binche, Belgium. The full company details are on the {legal}.',
        legal: 'Legal page',
        p2: 'For any question about your data, write to {email}.'
    },
    collected: {
        title: 'What this site collects',
        newsletter: {
            title: 'The newsletter form',
            p1: 'When you subscribe to my newsletter, I get your email address. I use it to send you the newsletter and nothing else. Each issue has a link to unsubscribe.',
            need: NEED.newsletter
        },
        analytics: {
            title: 'Analytics',
            p1: 'I count page views and a few clicks with Plausible. The requests go through a proxy on my own domain. Plausible sets no cookie and builds no profile of you, so this site has no cookie banner.'
        },
        logs: {
            title: 'Server logs',
            p1: 'Cloudflare hosts this site. Like every host, it keeps technical logs of the requests.',
            need: NEED.logs
        },
        not: {
            title: 'What this site does not do',
            items: ['No account and no sign-in', 'No advertising and no tracking across sites', 'No sale of your data']
        }
    },
    purposes: {
        title: 'Why I collect it',
        items: [
            'Your email address: to send you the newsletter that you asked for',
            'The analytics: to see which pages and links people use',
            'The server logs: to keep the site safe and working'
        ],
        need: NEED.basis
    },
    processors: { title: 'Who processes it', need: NEED.processors },
    retention: { title: 'How long I keep it', need: NEED.retention },
    rights: {
        title: 'Your rights',
        p1: 'You can ask me what data I hold about you, ask me to correct it or to delete it, and unsubscribe at any time. Write to {email}.',
        need: NEED.rights
    },
    changes: { title: 'Changes to this page', need: NEED.updated }
}

export type PrivacyCopy = typeof en

const fr: PrivacyCopy = {
    head: {
        eyebrow: 'Politique de confidentialité',
        title: 'Ce que ce site collecte, et pourquoi',
        lead: "Ce site collecte très peu de données. Cette page liste chacune d'elles, où elle va et combien de temps elle est conservée."
    },
    responsible: {
        title: 'Qui est responsable',
        p1: 'DeveloPassion SRL, mon entreprise, à Binche (Belgique). Toutes ses données sont sur la page {legal}.',
        legal: 'Mentions légales',
        p2: 'Pour toute question sur vos données, écrivez à {email}.'
    },
    collected: {
        title: 'Ce que ce site collecte',
        newsletter: {
            title: 'Le formulaire de la newsletter',
            p1: "Quand vous vous inscrivez à ma newsletter, je reçois votre adresse e-mail. Je l'utilise pour la newsletter, et rien d'autre. Chaque numéro contient un lien de désinscription.",
            need: NEED.newsletter
        },
        analytics: {
            title: 'Les statistiques de visite',
            p1: 'Je compte les pages vues et quelques clics avec Plausible, via un proxy sur mon propre domaine. Plausible ne dépose aucun cookie et ne crée aucun profil des visiteurs\u202F: ce site n\'a donc pas de bandeau de cookies.'
        },
        logs: {
            title: 'Les journaux du serveur',
            p1: 'Cloudflare héberge ce site. Comme tout hébergeur, il garde des journaux techniques des requêtes.',
            need: NEED.logs
        },
        not: {
            title: 'Ce que ce site ne fait pas',
            items: [
                'Pas de compte, pas de connexion',
                "Pas de publicité, pas de suivi d'un site à l'autre",
                'Pas de vente de vos données'
            ]
        }
    },
    purposes: {
        title: 'Pourquoi je les collecte',
        items: [
            'Votre adresse e-mail\u202F: vous envoyer la newsletter que vous avez demandée',
            'Les statistiques\u202F: savoir quelles pages et quels liens servent',
            'Les journaux du serveur\u202F: garder le site sûr et en marche'
        ],
        need: NEED.basis
    },
    processors: { title: 'Qui les traite', need: NEED.processors },
    retention: { title: 'Combien de temps je les garde', need: NEED.retention },
    rights: {
        title: 'Vos droits',
        p1: 'Vous pouvez me demander quelles données je détiens sur vous, me demander de les corriger ou de les supprimer, et vous désinscrire à tout moment. Écrivez à {email}.',
        need: NEED.rights
    },
    changes: { title: 'Modifications de cette page', need: NEED.updated }
}

export const PRIVACY_COPY: Readonly<Record<Lang, PrivacyCopy>> = { en, fr }
