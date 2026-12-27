// The copy of the Services page, in each language: the final text of
// `documentation/copy/services.*.md`. The name, the tag, the text and the
// points of each service, and the names of the formats, come from
// `services`; a service whose switch is off drops out with its texts.
// `{name}` marks a value that the page puts in.

import type { Lang } from '../i18n/lang.ts'
import { fillCopy } from './data-marks.ts'

const en = {
    head: {
        eyebrow: 'Services',
        title: 'How I help organizations and people',
        lead: 'AI adoption for organizations comes first. I also coach people on knowledge management, advise teams as a fractional CTO, and take software work on request. All in {formatCount} fixed formats.'
    },
    jump: {
        label: 'On this page',
        'ai-adoption': 'AI adoption',
        'pkm-coaching': 'PKM coaching',
        'fractional-cto': 'Fractional CTO',
        software: 'Software',
        formats: 'Formats'
    },
    ai: {
        primary: 'Write to me',
        secondary: 'Book a call',
        formatsTitle: 'How it starts',
        formatsNote: 'A workshop or a training is the first step.',
        formatsLink: 'See all {formatCount} formats'
    },
    proof: {
        eyebrow: 'Why me',
        title: '{years} years in IT, and AI every day',
        background: {
            title: 'My background',
            text: "I've worked in IT for {years} years: developer, technical lead, software, solution and infrastructure architect, team leader, IT security expert and DevSecOps architect. Today, I also work half time as an IT solution architect for a large financial organization in Belgium.",
            link: 'More about me'
        },
        aiWork: {
            title: 'My own AI work',
            text: 'AI agents work in my own company: they draft my content, watch my sales, maintain my notes and help me ship software, all from my own knowledge base. I build with AI too: AI skills, AI agents and agent memory for the Obsidian Starter Kit, the Build Your AI Ghostwriter guide, and Knowii Voice AI. And I write a LOT about AI and knowledge management.',
            link: 'Read my articles'
        },
        workshop: {
            tag: 'In French',
            title: 'A workshop I gave',
            text: 'The slides of the AI workshop I gave to the leadership team of a school: understand AI, get started with Claude, use it with care. Anyone can read them.',
            link: 'Open the slides'
        }
    },
    more: {
        eyebrow: 'More services',
        title: 'For people and for teams'
    },
    pkm: {
        write: 'Write to me',
        book: 'Book a call'
    },
    cto: {
        write: 'Write to me'
    },
    software: {
        write: 'Write to me'
    },
    formats: {
        eyebrow: 'Formats',
        title: '{formatCount} fixed formats',
        text: 'Every service fits one of these {formatCount}.',
        items: {
            workshop: {
                length: 'Half a day',
                text: 'The first step of AI adoption, for organizations and schools.'
            },
            training: {
                length: 'One day or three days',
                text: 'AI training for your people, on their own work.'
            },
            advisory: {
                length: 'By the month',
                text: 'A fixed number of hours each month, for AI adoption or as a fractional CTO.'
            },
            'pkm-coaching': {
                length: 'By the hour',
                text: 'One to one, on your own knowledge system.'
            }
        }
    },
    cta: {
        text: 'Want to talk about one of these services?',
        primary: 'Write to me',
        secondary: 'Book a call'
    }
}

export type ServicesCopy = typeof en

const fr: ServicesCopy = {
    head: {
        eyebrow: 'Services',
        title: "J'aide les organisations, et les personnes",
        lead: "L'adoption de l'IA dans les organisations passe en premier. Je propose aussi du coaching PKM, un rôle de CTO à temps partagé et, sur demande, de l'architecture et du développement logiciel. Le tout en {formatCount} formats fixes."
    },
    jump: {
        label: 'Sur cette page',
        'ai-adoption': "Adoption de l'IA",
        'pkm-coaching': 'Coaching PKM',
        'fractional-cto': 'CTO à temps partagé',
        software: 'Logiciel',
        formats: 'Formats'
    },
    ai: {
        primary: 'Écrivez-moi',
        secondary: 'Réserver un appel',
        formatsTitle: 'Par où commencer',
        formatsNote: "Un atelier ou une formation, c'est la première étape.",
        formatsLink: 'Voir les {formatCount} formats'
    },
    proof: {
        eyebrow: 'Pourquoi moi',
        title: "{years} ans d'informatique, et l'IA au quotidien",
        background: {
            title: 'Mon parcours',
            text: "Je travaille dans l'informatique depuis {years} ans : développeur, responsable technique, architecte logiciel, de solutions et d'infrastructure, chef d'équipe, expert en sécurité informatique et architecte DevSecOps. Aujourd'hui, je travaille aussi à mi-temps comme architecte de solutions informatiques pour une grande organisation financière belge.",
            link: 'En savoir plus sur moi'
        },
        aiWork: {
            title: 'Mon propre travail avec l\'IA',
            text: "Des agents d'IA travaillent dans ma propre entreprise : ils préparent mes contenus, suivent mes ventes, entretiennent mes notes et m'aident à livrer des logiciels, à partir de ma base de connaissances. Je construis aussi avec l'IA : des skills, des agents et une mémoire d'agent pour l'Obsidian Starter Kit, le guide Build Your AI Ghostwriter et Knowii Voice AI. Et j'écris BEAUCOUP sur l'IA et la gestion des connaissances.",
            link: 'Lire mes articles (en anglais)'
        },
        workshop: {
            tag: 'En français',
            title: "Un atelier que j'ai donné",
            text: "Les supports de l'atelier IA que j'ai donné à la direction d'une école : comprendre l'IA, démarrer avec Claude, l'utiliser avec prudence. Tout le monde peut les consulter.",
            link: 'Ouvrir les supports'
        }
    },
    more: {
        eyebrow: 'Autres services',
        title: 'Pour les personnes et pour les équipes'
    },
    pkm: {
        write: 'Écrivez-moi',
        book: 'Réserver un appel'
    },
    cto: {
        write: 'Écrivez-moi'
    },
    software: {
        write: 'Écrivez-moi'
    },
    formats: {
        eyebrow: 'Formats',
        title: '{formatCount} formats fixes',
        text: "Chaque service entre dans l'un de ces {formatCount} formats.",
        items: {
            workshop: {
                length: 'Une demi-journée',
                text: "La première étape de l'adoption de l'IA, pour les organisations et les écoles."
            },
            training: {
                length: 'Un jour ou trois jours',
                text: "Une formation à l'IA pour vos équipes, sur leur propre travail."
            },
            advisory: {
                length: 'Au mois',
                text: "Un nombre d'heures fixe chaque mois, pour l'adoption de l'IA ou comme CTO à temps partagé."
            },
            'pkm-coaching': {
                length: "À l'heure",
                text: 'En tête-à-tête, sur votre propre système de connaissances.'
            }
        }
    },
    cta: {
        text: 'Un de ces services vous intéresse ?',
        primary: 'Écrivez-moi',
        secondary: 'Réserver un appel'
    }
}

export const SERVICES_COPY: Readonly<Record<Lang, ServicesCopy>> = fillCopy({ en, fr })
