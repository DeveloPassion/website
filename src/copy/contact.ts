// The copy of the Contact page, in each language: the final text of
// `documentation/copy/contact.*.md`. The address and the booking link come
// from `contact`. The list "What to write about" follows the three doors and
// the services: a service whose switch is off drops out of it.
// `{name}` marks a value that the page puts in.

import type { Lang } from '../i18n/lang.ts'

const en = {
    head: {
        eyebrow: 'Contact',
        title: 'Write to me, or book a call',
        lead: 'One address and one booking link. Tell me who you are and what you have in mind.'
    },
    reach: {
        emailTitle: 'Write to me',
        emailText: 'I read and answer in English and in French.',
        callTitle: 'Or talk to me',
        callText: 'A {minutes}-minute video call. You pick the slot.',
        callButton: 'Book a {minutes}-minute call'
    },
    topics: {
        title: 'What to write about',
        doors: {
            'feature-me': {
                title: 'Feature me',
                text: 'A podcast, an interview, an article, an event'
            },
            'sponsor-or-deal': {
                title: 'Sponsor me or make a deal',
                text: 'Something for my readers and members'
            },
            partner: {
                title: 'Partner with me',
                text: 'The affiliate program, joint work'
            }
        },
        services: {
            'ai-adoption': {
                title: 'AI adoption for your organization',
                text: 'A workshop, a training, an advisory slot'
            },
            'pkm-coaching': {
                title: 'PKM coaching',
                text: 'One to one, by the hour'
            },
            'fractional-cto': {
                title: 'Fractional CTO',
                text: 'A monthly advisory slot'
            }
        }
    },
    support: {
        text: 'Already a customer? The support page takes you to your files, your first steps and the community.',
        button: 'Go to the support page'
    }
}

export type ContactCopy = typeof en

const fr: ContactCopy = {
    head: {
        eyebrow: 'Contact',
        title: 'Écrivez-moi, ou réservez un appel',
        lead: 'Une adresse et un lien de réservation. Dites-moi qui vous êtes et ce que vous avez en tête.'
    },
    reach: {
        emailTitle: "M'écrire",
        emailText: 'Je lis et je réponds en français et en anglais.',
        callTitle: 'Ou me parler',
        callText: 'Un appel vidéo de {minutes} minutes. Vous choisissez le créneau.',
        callButton: 'Réserver un appel de {minutes} minutes'
    },
    topics: {
        title: "Pourquoi m'écrire",
        doors: {
            'feature-me': {
                title: "M'inviter",
                text: 'Un podcast, une interview, un article, un événement'
            },
            'sponsor-or-deal': {
                title: 'Me sponsoriser ou proposer un partenariat',
                text: 'Quelque chose pour mes lecteurs et mes membres'
            },
            partner: {
                title: 'Collaborer avec moi',
                text: "Le programme d'affiliation, des projets communs"
            }
        },
        services: {
            'ai-adoption': {
                title: "L'adoption de l'IA dans votre organisation",
                text: 'Un atelier, une formation, un créneau de conseil'
            },
            'pkm-coaching': {
                title: 'Coaching PKM',
                text: "En tête-à-tête, à l'heure"
            },
            'fractional-cto': {
                title: 'CTO à temps partagé',
                text: 'Un créneau de conseil mensuel'
            }
        }
    },
    support: {
        text: "Déjà client ? La page d'assistance vous mène à vos fichiers, à vos premiers pas et à la communauté.",
        button: "Aller à la page d'assistance"
    }
}

export const CONTACT_COPY: Readonly<Record<Lang, ContactCopy>> = { en, fr }
