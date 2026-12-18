// The copy of the home page, in each language: the draft text of the
// approved mockups. The final copy comes later from `documentation/copy/`.
// Names, links and numbers are not here: they come from the data files.
// `{name}` marks a value that the page puts in.

import type { Lang } from '../i18n/lang.ts'

const en = {
    hero: {
        eyebrow: 'DeveloPassion',
        titleStart: "I'm Sébastien Dubois, an ",
        titleAccent: 'AI and knowledge management',
        titleEnd: ' expert and a software architect.',
        lead: 'DeveloPassion is my company. This is the place to work with me: feature me, sponsor my work, build something together, or bring me into your organisation.',
        primary: 'Work with me',
        secondary: 'See what I make',
        since: 'since {month}'
    },
    doors: {
        eyebrow: 'Work with me',
        title: 'You have a proposal. Pick your door.'
    },
    numbers: {
        title: 'In numbers'
    },
    services: {
        eyebrow: 'Services',
        title: 'For organisations, and for people',
        formats: 'Four fixed formats',
        more: 'See the services'
    },
    make: {
        eyebrow: 'What I make',
        title: 'Nine families, one page',
        lead: 'Each thing has one line and one link to the place where it lives.'
    },
    about: {
        eyebrow: 'About',
        title: '{years} years in IT, and a lot of notes',
        more: 'More about me'
    },
    contact: {
        title: 'Have something in mind? Write to me.',
        text: 'Tell me who you are and what you propose. Or book a {minutes}-minute call.'
    }
}

export type HomeCopy = typeof en

const fr: HomeCopy = {
    hero: {
        eyebrow: 'DeveloPassion',
        titleStart: 'Je suis Sébastien Dubois, expert en ',
        titleAccent: 'IA et en gestion des connaissances',
        titleEnd: ', et architecte logiciel.',
        lead: "DeveloPassion est mon entreprise. C'est ici que l'on travaille avec moi : m'inviter, sponsoriser mon travail, construire quelque chose ensemble, ou me faire intervenir dans votre organisation.",
        primary: 'Travailler avec moi',
        secondary: 'Voir ce que je crée',
        since: 'depuis {month}'
    },
    doors: {
        eyebrow: 'Travailler avec moi',
        title: 'Vous avez une proposition. Choisissez votre porte.'
    },
    numbers: {
        title: 'En chiffres'
    },
    services: {
        eyebrow: 'Services',
        title: 'Pour les organisations, et pour les personnes',
        formats: 'Quatre formats fixes',
        more: 'Voir les services'
    },
    make: {
        eyebrow: 'Ce que je crée',
        title: 'Neuf familles, une seule page',
        lead: "Chaque chose a une ligne et un lien vers l'endroit où elle vit."
    },
    about: {
        eyebrow: 'À propos',
        title: "{years} ans d'informatique, et beaucoup de notes",
        more: 'En savoir plus sur moi'
    },
    contact: {
        title: 'Une idée en tête ? Écrivez-moi.',
        text: 'Dites-moi qui vous êtes et ce que vous proposez. Ou réservez un appel de {minutes} minutes.'
    }
}

export const HOME_COPY: Readonly<Record<Lang, HomeCopy>> = { en, fr }
