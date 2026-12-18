// The copy of the Media kit page, in each language
// (`documentation/copy/media-kit.*.md`). The bios and the topics are the text
// files of the kit, shown as they are; the file names, the logos and their
// lines come from `src/data/media-kit.ts`. `{name}` marks a value that the
// page puts in.

import type { Lang } from '../i18n/lang.ts'

const en = {
    head: {
        eyebrow: 'For hosts and journalists',
        title: 'Media kit',
        lead: 'My bios, my portrait, the logos and the topics I speak about. Take what you need. No need to wait for a reply from me.'
    },
    jump: {
        label: 'On this page',
        bios: 'Bios',
        portrait: 'Portrait',
        logos: 'Logos',
        topics: 'Topics',
        contact: 'Contact'
    },
    bios: {
        number: '01',
        title: 'Bios',
        text: 'A short one and a long one, in the third person. Both also exist in French.',
        short: 'Short bio',
        long: 'Long bio',
        copy: 'Copy',
        copied: 'Copied',
        fileEn: 'English text file',
        fileFr: 'French text file'
    },
    portrait: {
        number: '02',
        title: 'Portrait',
        text: "The portrait from my main site. It's the only photo of the kit.",
        meta: 'JPEG, {width} x {height} px.',
        download: 'Download the portrait'
    },
    logos: {
        number: '03',
        title: 'Logos',
        text: 'Use the "on dark" files on a dark surface and the "on light" files on a light one. Keep a clear space of one quarter of the circle around the logo.',
        developassion: 'DeveloPassion',
        knowii: 'Knowii',
        svg: 'SVG',
        png: 'PNG',
        note: 'The brand colors: turquoise for the flower, white or ink for the circle and the name, on the dark Aurora background or on a light surface. Need another format? Write to me.'
    },
    topics: {
        number: '04',
        title: 'Topics',
        text: 'What I speak about, in English or in French.'
    },
    contact: {
        number: '05',
        title: 'Contact',
        text: "For an invitation, a question, or a file you can't find here.",
        email: 'Email',
        call: 'Call',
        callValue: 'Book a {minutes}-minute call',
        more: 'More',
        moreValue: 'How to feature me'
    }
}

export type MediaKitCopy = typeof en

const fr: MediaKitCopy = {
    head: {
        eyebrow: 'Pour les animateurs et les journalistes',
        title: 'Kit presse',
        lead: "Mes bios, mon portrait, les logos et les sujets dont je parle. Servez-vous. Pas besoin d'attendre ma réponse."
    },
    jump: {
        label: 'Sur cette page',
        bios: 'Bios',
        portrait: 'Portrait',
        logos: 'Logos',
        topics: 'Sujets',
        contact: 'Contact'
    },
    bios: {
        number: '01',
        title: 'Bios',
        text: 'Une courte et une longue, à la troisième personne. Les deux existent aussi en anglais.',
        short: 'Bio courte',
        long: 'Bio longue',
        copy: 'Copier',
        copied: 'Copié',
        fileEn: 'Fichier texte en anglais',
        fileFr: 'Fichier texte en français'
    },
    portrait: {
        number: '02',
        title: 'Portrait',
        text: "Le portrait de mon site principal. C'est la seule photo du kit.",
        meta: 'JPEG, {width} x {height} px.',
        download: 'Télécharger le portrait'
    },
    logos: {
        number: '03',
        title: 'Logos',
        text: "Les fichiers «\u202Fon-dark\u202F» vont sur un fond sombre, les fichiers «\u202Fon-light\u202F» sur un fond clair. Gardez autour du logo un espace libre d'un quart du cercle.",
        developassion: 'DeveloPassion',
        knowii: 'Knowii',
        svg: 'SVG',
        png: 'PNG',
        note: 'Les couleurs de la marque\u202F: turquoise pour la fleur, blanc ou encre pour le cercle et le nom, sur le fond sombre Aurora ou sur une surface claire. Il vous faut un autre format\u202F? Écrivez-moi.'
    },
    topics: {
        number: '04',
        title: 'Sujets',
        text: 'Ce dont je parle, en français ou en anglais.'
    },
    contact: {
        number: '05',
        title: 'Contact',
        text: 'Pour une invitation, une question, ou un fichier que vous ne trouvez pas ici.',
        email: 'E-mail',
        call: 'Appel',
        callValue: 'Réserver un appel de {minutes} minutes',
        more: 'Plus',
        moreValue: "Comment m'inviter"
    }
}

export const MEDIA_KIT_COPY: Readonly<Record<Lang, MediaKitCopy>> = { en, fr }
