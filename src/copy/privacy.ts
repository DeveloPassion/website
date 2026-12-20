// The copy of the Privacy policy page, in each language
// (`documentation/copy/privacy.*.md`). `{name}` marks a link or a value that
// the page puts in: `{legal}`, `{cloudflare}` and `{authority}` are links with
// the text of the key of that name, `{email}` is the address, `{updated}` is
// the date of the last update (`src/data/policies.ts`).

import type { Lang } from '../i18n/lang.ts'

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
            p2: 'The form sends your address to Ghost(Pro), the service that hosts dsebastien.net. You first get a mail to confirm your subscription. After that, Ghost(Pro) sends you each issue.'
        },
        analytics: {
            title: 'Analytics',
            p1: 'I count page views and a few clicks with Plausible. The requests go through a proxy on my own domain. Plausible sets no cookie and builds no profile of you, so this site has no cookie banner.'
        },
        logs: {
            title: 'Server logs',
            p1: 'Cloudflare hosts this site. Like every host, it keeps technical logs of the requests.',
            p2: 'For each request, Cloudflare processes your IP address, the time, the address of the page and the type of your browser. It needs them to deliver the site and to stop abuse. I keep no copy of these logs.'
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
        basis: {
            p1: 'The legal basis for the newsletter is your consent. You give it with the form and the confirmation mail, and you take it back with the unsubscribe link.',
            p2: 'The legal basis for the analytics and the server logs is my legitimate interest in the two goals above. The analytics keep no IP address.'
        }
    },
    processors: {
        title: 'Who processes it',
        items: [
            'Cloudflare (United States): the hosting of this site',
            'Ghost Foundation (Singapore): Ghost(Pro), for the newsletter',
            'Plausible Insights (Estonia): the analytics, with the data kept in the European Union'
        ],
        p1: 'The data that goes to Cloudflare and to Ghost can leave the European Union. These transfers rely on the standard contractual clauses (contract terms approved by the European Commission).',
        p2: 'This site also links to other services, for example Calendly to book a call or Gumroad to buy a product. When you follow such a link, the privacy policy of that service applies.'
    },
    retention: {
        title: 'How long I keep it',
        items: [
            'Your email address: as long as you are subscribed',
            'The analytics: they stay, because they are totals with no personal data',
            'The server logs: for the period that Cloudflare sets, in the {cloudflare}'
        ],
        cloudflare: 'Cloudflare privacy policy',
        p1: 'When you unsubscribe, the issues stop. Your address stays on the list, marked as unsubscribed, until you ask me to delete it. Then I delete it.'
    },
    rights: {
        title: 'Your rights',
        p1: 'The European data protection law (GDPR) gives you these rights over your data:',
        items: [
            'See the data that I hold about you',
            'Correct it',
            'Delete it',
            'Limit how I use it',
            'Object to how I use it',
            'Receive it in a common format',
            'Take back your consent at any time'
        ],
        p2: 'To use one of these rights, write to {email}. I answer within one month.',
        p3: 'To make a complaint, contact the Belgian {authority}. If you live in another country of the European Union, you can go to the authority of that country.',
        authority: 'Data Protection Authority'
    },
    changes: {
        title: 'Changes to this page',
        p1: 'Last update: {updated}.',
        p2: 'When this policy changes, this date changes too.'
    }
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
            p2: "Le formulaire transmet votre adresse à Ghost(Pro), le service qui héberge dsebastien.net. Vous recevez d'abord un e-mail pour confirmer votre inscription. Ensuite, Ghost(Pro) vous envoie chaque numéro."
        },
        analytics: {
            title: 'Les statistiques de visite',
            p1: 'Je compte les pages vues et quelques clics avec Plausible, via un proxy sur mon propre domaine. Plausible ne dépose aucun cookie et ne crée aucun profil des visiteurs\u202F: ce site n\'a donc pas de bandeau de cookies.'
        },
        logs: {
            title: 'Les journaux du serveur',
            p1: 'Cloudflare héberge ce site. Comme tout hébergeur, il garde des journaux techniques des requêtes.',
            p2: "Pour chaque requête, Cloudflare traite votre adresse IP, l'heure, l'adresse de la page et le type de votre navigateur. Il en a besoin pour afficher le site et bloquer les abus. Je ne garde aucune copie de ces journaux."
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
        basis: {
            p1: "La base légale de la newsletter est votre consentement. Vous le donnez avec le formulaire et l'e-mail de confirmation, et vous le retirez avec le lien de désinscription.",
            p2: 'La base légale des statistiques et des journaux du serveur est mon intérêt légitime, pour les deux raisons ci-dessus. Les statistiques ne conservent aucune adresse IP.'
        }
    },
    processors: {
        title: 'Qui les traite',
        items: [
            "Cloudflare (États-Unis)\u202F: l'hébergement de ce site",
            'Ghost Foundation (Singapour)\u202F: Ghost(Pro), pour la newsletter',
            "Plausible Insights (Estonie)\u202F: les statistiques, avec des données conservées dans l'Union européenne"
        ],
        p1: "Les données confiées à Cloudflare et à Ghost peuvent sortir de l'Union européenne. Ces transferts reposent sur les clauses contractuelles types (un modèle de contrat approuvé par la Commission européenne).",
        p2: "Ce site renvoie aussi vers d'autres services, par exemple Calendly pour réserver un appel ou Gumroad pour acheter un produit. Quand vous suivez un de ces liens, c'est la politique de confidentialité de ce service qui s'applique."
    },
    retention: {
        title: 'Combien de temps je les garde',
        items: [
            'Votre adresse e-mail\u202F: tant que votre inscription est active',
            'Les statistiques\u202F: elles restent, car ce sont des totaux sans aucune donnée personnelle',
            'Les journaux du serveur\u202F: pendant la durée fixée par Cloudflare, dans la {cloudflare}'
        ],
        cloudflare: 'politique de confidentialité de Cloudflare',
        p1: "Quand vous vous désinscrivez, les numéros s'arrêtent. Votre adresse reste sur la liste, marquée comme désinscrite, jusqu'à ce que vous me demandiez de la supprimer. Je la supprime alors."
    },
    rights: {
        title: 'Vos droits',
        p1: 'La loi européenne sur la protection des données (RGPD) vous donne ces droits sur vos données\u202F:',
        items: [
            'Voir les données que je détiens sur vous',
            'Les corriger',
            'Les supprimer',
            "En limiter l'utilisation",
            'Vous opposer à leur utilisation',
            'Les recevoir dans un format courant',
            'Retirer votre consentement à tout moment'
        ],
        p2: "Pour exercer un de ces droits, écrivez à {email}. Je réponds dans un délai d'un mois.",
        p3: "Pour déposer une plainte, adressez-vous à l'{authority}, en Belgique. Si vous vivez dans un autre pays de l'Union européenne, vous pouvez vous adresser à l'autorité de ce pays.",
        authority: 'Autorité de protection des données'
    },
    changes: {
        title: 'Modifications de cette page',
        p1: 'Dernière mise à jour\u202F: {updated}.',
        p2: 'Quand cette politique change, cette date change aussi.'
    }
}

export const PRIVACY_COPY: Readonly<Record<Lang, PrivacyCopy>> = { en, fr }
