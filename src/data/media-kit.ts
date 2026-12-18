// The files of the media kit. The bios are in `profile.ts`, the topics in
// `topics.ts`. File names: lowercase words joined with hyphens. The files
// themselves are in `documentation/design/mockups/assets/media-kit/` until the
// media kit page moves them under `public/media-kit/`.

import type { Text } from '../i18n/lang.ts'

export const MEDIA_KIT_FOLDER = '/media-kit'

export interface Photo {
    readonly file: string
    readonly width: number
    readonly height: number
    readonly alt: Text
}

export interface Logo {
    readonly brand: 'developassion' | 'knowii'
    /** The file name with no extension: an SVG and a PNG exist for each logo. */
    readonly file: string
    /** The surface that the logo is made for. */
    readonly surface: 'dark' | 'light'
    readonly name: Text
    readonly use: Text
}

/** The portrait of the main site: the one photo of the kit. */
export const PHOTO: Photo = {
    file: 'photos/sebastien-dubois-portrait.jpg',
    width: 2000,
    height: 1333,
    alt: {
        en: 'Portrait of Sébastien Dubois, smiling, in a white t-shirt',
        fr: 'Portrait de Sébastien Dubois, souriant, en t-shirt blanc'
    }
}

/** The text files of the bios, in each language. */
export const BIO_FILES = {
    short: { en: 'bios/bio-short-en.md', fr: 'bios/bio-short-fr.md' },
    long: { en: 'bios/bio-long-en.md', fr: 'bios/bio-long-fr.md' }
} as const satisfies Record<string, Text>

export const LOGOS: readonly Logo[] = [
    {
        brand: 'developassion',
        file: 'logos/developassion-logo',
        surface: 'dark',
        name: { en: 'Horizontal, with its background', fr: 'Horizontal, avec son fond' },
        use: { en: 'For a surface with no colour of its own.', fr: 'Pour une surface sans couleur propre.' }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-logo-on-dark',
        surface: 'dark',
        name: { en: 'Horizontal, on dark', fr: 'Horizontal, sur fond sombre' },
        use: { en: 'Transparent.', fr: 'Transparent.' }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-logo-on-light',
        surface: 'light',
        name: { en: 'Horizontal, on light', fr: 'Horizontal, sur fond clair' },
        use: { en: 'Transparent.', fr: 'Transparent.' }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-logo-slogan-on-dark',
        surface: 'dark',
        name: { en: 'With the slogan, on dark', fr: 'Avec le slogan, sur fond sombre' },
        use: { en: 'At 320 px wide or more.', fr: 'À partir de 320 px de large.' }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-logo-slogan-on-light',
        surface: 'light',
        name: { en: 'With the slogan, on light', fr: 'Avec le slogan, sur fond clair' },
        use: { en: 'At 320 px wide or more.', fr: 'À partir de 320 px de large.' }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-logo-stacked-on-dark',
        surface: 'dark',
        name: { en: 'Stacked, on dark', fr: 'Empilé, sur fond sombre' },
        use: { en: 'For square and tall spaces.', fr: 'Pour les espaces carrés et hauts.' }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-logo-stacked-on-light',
        surface: 'light',
        name: { en: 'Stacked, on light', fr: 'Empilé, sur fond clair' },
        use: { en: 'For square and tall spaces.', fr: 'Pour les espaces carrés et hauts.' }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-symbol-on-dark',
        surface: 'dark',
        name: { en: 'Symbol, on dark', fr: 'Symbole, sur fond sombre' },
        use: { en: 'The flower in its circle.', fr: 'La fleur dans son cercle.' }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-symbol-on-light',
        surface: 'light',
        name: { en: 'Symbol, on light', fr: 'Symbole, sur fond clair' },
        use: { en: 'The flower in its circle.', fr: 'La fleur dans son cercle.' }
    },
    {
        brand: 'knowii',
        file: 'logos/knowii-logo',
        surface: 'dark',
        name: { en: 'Knowii logo', fr: 'Logo Knowii' },
        use: { en: 'It needs a dark background.', fr: 'Il demande un fond sombre.' }
    },
    {
        brand: 'knowii',
        file: 'logos/knowii-mark',
        surface: 'light',
        name: { en: 'Knowii mark', fr: 'Marque Knowii' },
        use: { en: 'Transparent.', fr: 'Transparent.' }
    }
]
