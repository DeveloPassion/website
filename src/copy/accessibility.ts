// The copy of the Accessibility statement, in each language
// (`documentation/copy/accessibility.*.md`). The page states a target, not a
// conformance. `{email}` marks the link that the page puts in;
// `{statementDate}` and `{checkDate}` are the dates of `src/data/policies.ts`.

import type { Lang } from '../i18n/lang.ts'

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
        p3: 'The two PDF files of the terms and conditions (older documents, in French) do not meet the target. They hold real text, but they have no structure tags and do not declare their language. A screen reader can read the words, but it can get the order or the voice wrong. Version 2 is also a web page, in French, with the same text. That page aims at the same target as the other pages of the site. Version 1 is only a PDF file.',
        p4: 'Do you need the terms in another format? Write to {email}.'
    },
    gaps: {
        title: 'Known gaps',
        p1: 'Before the launch, every page of the site and the two "not found" pages were checked in English and in French, in light and in dark mode, on a wide screen and on a phone screen.',
        p2: 'The checks used an automatic checker (axe-core 4.14.1, with the rules of WCAG 2.0, 2.1 and 2.2 at levels A and AA), Lighthouse, and scripts that test the keyboard, the size of the touch targets, a screen 320 px wide and reduced motion.',
        p3: 'These checks found four failures, and I fixed them. After the fixes, the automatic checker finds no violation on any page.',
        p4: 'No test with a screen reader was done yet. And an automatic check does not prove that a site fully conforms.'
    },
    report: {
        title: 'Report a problem',
        p1: 'Something does not work for you? Write to {email}. Tell me the page, what you tried to do, and the browser or the assistive technology that you use.'
    },
    statement: {
        title: 'About this statement',
        p1: 'I wrote this statement on {statementDate}. The last check of the site was on {checkDate}.'
    }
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
        p3: "Les deux fichiers PDF des conditions générales (des documents plus anciens, en français) n'atteignent pas l'objectif. Ils contiennent du vrai texte, mais ils n'ont pas de balises de structure et ne déclarent pas leur langue. Un lecteur d'écran peut lire les mots, mais il peut se tromper d'ordre ou de voix. La version 2 existe aussi en page web, en français, avec le même texte. Cette page vise le même objectif que les autres pages du site. La version 1 existe seulement en PDF.",
        p4: 'Vous avez besoin des conditions générales dans un autre format\u202F? Écrivez à {email}.'
    },
    gaps: {
        title: 'Problèmes connus',
        p1: 'Avant le lancement, toutes les pages du site et les deux pages «\u00A0introuvable\u00A0» ont été vérifiées en anglais et en français, en mode clair et en mode sombre, sur un grand écran et sur un écran de téléphone.',
        p2: 'Les vérifications ont utilisé un outil automatique (axe-core 4.14.1, avec les règles des WCAG 2.0, 2.1 et 2.2 aux niveaux A et AA), Lighthouse, et des scripts qui testent le clavier, la taille des zones tactiles, un écran de 320 px de large et la réduction des animations.',
        p3: "Ces vérifications ont trouvé quatre erreurs, et je les ai corrigées. Depuis, l'outil automatique ne trouve plus aucune erreur, sur aucune page.",
        p4: "Aucun test avec un lecteur d'écran n'a encore été fait. Et une vérification automatique ne prouve pas qu'un site est entièrement conforme."
    },
    report: {
        title: 'Signaler un problème',
        p1: "Quelque chose ne fonctionne pas pour vous\u202F? Écrivez à {email}. Indiquez-moi la page, ce que vous avez essayé de faire, et le navigateur ou la technologie d'assistance que vous utilisez."
    },
    statement: {
        title: 'À propos de cette déclaration',
        p1: "J'ai rédigé cette déclaration le {statementDate}. La dernière vérification du site date du {checkDate}."
    }
}

export const ACCESSIBILITY_COPY: Readonly<Record<Lang, AccessibilityCopy>> = { en, fr }
