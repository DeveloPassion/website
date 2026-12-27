// The copy of the home page, in each language: the final text of
// `documentation/copy/home.*.md`. Names, links and numbers are not here: they
// come from the data files (the doors from `topics`, the lead service from
// `services`, the numbers from `numbers`, the tiles from `catalog`, the
// values from `values`). `{name}` marks a value that the page puts in.

import type { Lang } from '../i18n/lang.ts'
import { fillCopy } from './data-marks.ts'

const en = {
    hero: {
        eyebrow: 'DeveloPassion',
        titleStart: "I'm Sébastien Dubois, an ",
        titleAccent: 'AI expert, knowledge management expert',
        titleEnd: ' and software architect.',
        lead: 'My company, DeveloPassion, runs on AI, and my knowledge base is why it works so well. Bring me into your organization, feature me, sponsor my work, or build something with me.',
        primary: 'Work with me',
        secondary: 'See what I make',
        since: 'since {month}',
        animation: {
            pause: 'Pause the animation',
            play: 'Play the animation'
        }
    },
    doors: {
        eyebrow: 'Work with me',
        title: 'You have a proposal. Pick the door that fits.'
    },
    numbers: {
        title: 'In numbers'
    },
    services: {
        eyebrow: 'Services',
        title: 'For organizations and for individuals',
        lead: {
            tag: 'For organizations',
            items: {
                governance: 'AI governance',
                sdlc: 'AI in the software development life cycle',
                marketplace: 'Setup of an internal AI marketplace',
                tools: 'Help with GitHub Copilot Enterprise, Claude and Claude Code'
            },
            primary: 'See the services',
            secondary: 'Book a call'
        },
        formats: '{formatCount} fixed formats'
    },
    make: {
        eyebrow: 'What I make',
        title: '{familyCount} families, one page',
        lead: 'Each item gets one line and one link to the place where it lives.'
    },
    about: {
        eyebrow: 'About',
        title: '{years} years in IT, AI every day, and a lot of notes',
        more: 'More about me'
    },
    contact: {
        title: 'Have something in mind? Write to me.',
        text: 'Tell me who you are and what you propose. Or book a {minutes}-minute call.',
        book: 'Book a call'
    }
}

export type HomeCopy = typeof en

const fr: HomeCopy = {
    hero: {
        eyebrow: 'DeveloPassion',
        titleStart: 'Je suis Sébastien Dubois, ',
        titleAccent: 'expert en IA, expert en gestion des connaissances',
        titleEnd: ' et architecte logiciel.',
        lead: "L'IA fait tourner mon entreprise, DeveloPassion, et c'est grâce à ma base de connaissances qu'elle le fait si bien. Faites-moi intervenir dans votre organisation, invitez-moi, sponsorisez mon travail ou montons un projet ensemble.",
        primary: 'Travailler avec moi',
        secondary: 'Voir ce que je crée',
        since: 'depuis {month}',
        animation: {
            pause: "Mettre l'animation en pause",
            play: "Relancer l'animation"
        }
    },
    doors: {
        eyebrow: 'Travailler avec moi',
        title: "Vous avez une proposition. Voici trois portes d'entrée."
    },
    numbers: {
        title: 'En chiffres'
    },
    services: {
        eyebrow: 'Services',
        title: 'Pour les organisations et pour les particuliers',
        lead: {
            tag: 'Pour les organisations',
            items: {
                governance: "Gouvernance de l'IA",
                sdlc: "L'IA dans le cycle de développement logiciel",
                marketplace: "Mise en place d'une marketplace IA interne",
                tools: 'Accompagnement sur GitHub Copilot Enterprise, Claude et Claude Code'
            },
            primary: 'Voir les services',
            secondary: 'Réserver un appel'
        },
        formats: '{formatCount} formats fixes'
    },
    make: {
        eyebrow: 'Ce que je crée',
        title: '{familyCount} familles, une seule page',
        lead: "Chaque élément a une ligne et un lien vers l'endroit où il se trouve."
    },
    about: {
        eyebrow: 'À propos',
        title: "{years} ans d'informatique, l'IA au quotidien et beaucoup de notes",
        more: 'En savoir plus sur moi'
    },
    contact: {
        title: 'Une idée en tête ? Écrivez-moi.',
        text: 'Dites-moi qui vous êtes et ce que vous proposez. Ou réservez un appel de {minutes} minutes.',
        book: 'Réserver un appel'
    }
}

export const HOME_COPY: Readonly<Record<Lang, HomeCopy>> = fillCopy({ en, fr })
