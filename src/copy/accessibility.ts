// The copy of the Accessibility statement, in each language
// (`documentation/copy/accessibility.*.md`). The page states a target, not a
// conformance. A fact that is still missing is a marker made with `need()`.
// `{email}` marks the link that the page puts in.

import type { Lang } from '../i18n/lang.ts'
import { need } from '../lib/need.ts'

const NEED = {
    pdf: need('accessibility', 'whether the two PDF files of the terms are accessible'),
    gaps: need('accessibility', 'result of the checks before the launch'),
    date: need('accessibility', 'date of the statement and of the last check')
}

const en = {
    head: {
        eyebrow: 'Accessibility statement',
        title: 'This site must work for everyone',
        lead: 'If a page does not work with your keyboard, your screen reader or your settings, I want to know.'
    },
    target: {
        title: 'The target',
        p1: 'The target is level AA of the Web Content Accessibility Guidelines (WCAG) 2.2.',
        p2: 'In practice, the target asks for this:',
        items: [
            'Every page works with a keyboard alone, the menu and the search included',
            'Text has enough contrast in both themes, in light and in dark mode',
            'The focus is always visible',
            'Motion stops when your system asks for less motion',
            'Controls are large enough for a finger'
        ]
    },
    scope: {
        title: 'What it covers',
        p1: 'All the pages of developassion.be, in English and in French.',
        p2: 'It does not cover the other sites that this site links to.',
        need: NEED.pdf
    },
    gaps: { title: 'Known gaps', need: NEED.gaps },
    report: {
        title: 'Report a problem',
        p1: 'Something does not work for you? Write to {email}. Tell me the page, what you tried to do, and the browser or the assistive technology that you use.'
    },
    statement: { title: 'About this statement', need: NEED.date }
}

export type AccessibilityCopy = typeof en

const fr: AccessibilityCopy = {
    head: {
        eyebrow: "Déclaration d'accessibilité",
        title: 'Ce site doit fonctionner pour tout le monde',
        lead: "Si une page ne fonctionne pas avec votre clavier, votre lecteur d'écran ou vos réglages, je veux le savoir."
    },
    target: {
        title: "L'objectif",
        p1: "L'objectif est le niveau AA des Règles pour l'accessibilité des contenus Web (WCAG) 2.2.",
        p2: "Concrètement, l'objectif demande ceci\u202F:",
        items: [
            'Chaque page fonctionne au clavier seul, menu et recherche compris',
            'Le texte est assez contrasté dans les deux thèmes, en mode clair comme en sombre',
            'Le focus est toujours visible',
            "Les animations s'arrêtent si votre système réduit les animations",
            'Les boutons et les liens sont assez grands pour un doigt'
        ]
    },
    scope: {
        title: "Ce qu'elle couvre",
        p1: 'Toutes les pages de developassion.be, en anglais et en français.',
        p2: 'Elle ne couvre pas les autres sites vers lesquels ce site renvoie.',
        need: NEED.pdf
    },
    gaps: { title: 'Problèmes connus', need: NEED.gaps },
    report: {
        title: 'Signaler un problème',
        p1: "Quelque chose ne fonctionne pas pour vous\u202F? Écrivez à {email}. Indiquez-moi la page, ce que vous avez essayé de faire, et le navigateur ou la technologie d'assistance que vous utilisez."
    },
    statement: { title: 'À propos de cette déclaration', need: NEED.date }
}

export const ACCESSIBILITY_COPY: Readonly<Record<Lang, AccessibilityCopy>> = { en, fr }
