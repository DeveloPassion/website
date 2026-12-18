// The files of the media kit, under `public/media-kit/` (a copy of
// `documentation/design/mockups/assets/media-kit/`, same names). The page
// shows the bios and the topics of these files as they are. File names:
// lowercase words joined with hyphens.

import type { Lang, Text } from '../i18n/lang.ts'

/** The folder of the kit on the site. */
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
    /** The surface that the logo is made for: its preview shows on it. */
    readonly surface: 'dark' | 'light'
    readonly name: Text
    readonly use: Text
    readonly alt: Text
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

/** The text files of the bios and of the topics, in each language. */
export const TEXT_FILES = {
    bioShort: { en: 'bios/bio-short-en.md', fr: 'bios/bio-short-fr.md' },
    bioLong: { en: 'bios/bio-long-en.md', fr: 'bios/bio-long-fr.md' },
    topics: { en: 'bios/topics-en.md', fr: 'bios/topics-fr.md' }
} as const satisfies Record<string, Text>

/** The bio files only (the shape that the first data files used). */
export const BIO_FILES = { short: TEXT_FILES.bioShort, long: TEXT_FILES.bioLong } as const

export const LOGOS: readonly Logo[] = [
    {
        brand: 'developassion',
        file: 'logos/developassion-logo',
        surface: 'dark',
        name: { en: 'Horizontal, with its background', fr: 'Horizontal, avec son fond' },
        use: {
            en: 'It brings its own dark Aurora background.',
            fr: 'Il apporte son propre fond sombre Aurora.'
        },
        alt: {
            en: 'DeveloPassion logo on the dark Aurora background',
            fr: 'Logo DeveloPassion sur le fond sombre Aurora'
        }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-logo-on-dark',
        surface: 'dark',
        name: { en: 'Horizontal, on dark', fr: 'Horizontal, sur fond sombre' },
        use: { en: 'Transparent background.', fr: 'Fond transparent.' },
        alt: {
            en: 'DeveloPassion logo for dark surfaces',
            fr: 'Logo DeveloPassion pour les fonds sombres'
        }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-logo-on-light',
        surface: 'light',
        name: { en: 'Horizontal, on light', fr: 'Horizontal, sur fond clair' },
        use: { en: 'Transparent background.', fr: 'Fond transparent.' },
        alt: {
            en: 'DeveloPassion logo for light surfaces',
            fr: 'Logo DeveloPassion pour les fonds clairs'
        }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-logo-slogan-on-dark',
        surface: 'dark',
        name: { en: 'With the slogan, on dark', fr: 'Avec le slogan, sur fond sombre' },
        use: { en: 'Use it at 320 px wide or more.', fr: 'À utiliser à partir de 320 px de large.' },
        alt: {
            en: 'DeveloPassion logo with the slogan, for dark surfaces',
            fr: 'Logo DeveloPassion avec le slogan, pour les fonds sombres'
        }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-logo-slogan-on-light',
        surface: 'light',
        name: { en: 'With the slogan, on light', fr: 'Avec le slogan, sur fond clair' },
        use: { en: 'Use it at 320 px wide or more.', fr: 'À utiliser à partir de 320 px de large.' },
        alt: {
            en: 'DeveloPassion logo with the slogan, for light surfaces',
            fr: 'Logo DeveloPassion avec le slogan, pour les fonds clairs'
        }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-logo-stacked-on-dark',
        surface: 'dark',
        name: { en: 'Stacked, on dark', fr: 'Empilé, sur fond sombre' },
        use: { en: 'For square and tall spaces.', fr: 'Pour les espaces carrés ou en hauteur.' },
        alt: {
            en: 'DeveloPassion stacked logo for dark surfaces',
            fr: 'Logo DeveloPassion empilé, pour les fonds sombres'
        }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-logo-stacked-on-light',
        surface: 'light',
        name: { en: 'Stacked, on light', fr: 'Empilé, sur fond clair' },
        use: { en: 'For square and tall spaces.', fr: 'Pour les espaces carrés ou en hauteur.' },
        alt: {
            en: 'DeveloPassion stacked logo for light surfaces',
            fr: 'Logo DeveloPassion empilé, pour les fonds clairs'
        }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-symbol-on-dark',
        surface: 'dark',
        name: { en: 'Symbol, on dark', fr: 'Symbole, sur fond sombre' },
        use: { en: 'The flower in its circle.', fr: 'La fleur dans son cercle.' },
        alt: {
            en: 'DeveloPassion symbol for dark surfaces',
            fr: 'Symbole DeveloPassion pour les fonds sombres'
        }
    },
    {
        brand: 'developassion',
        file: 'logos/developassion-symbol-on-light',
        surface: 'light',
        name: { en: 'Symbol, on light', fr: 'Symbole, sur fond clair' },
        use: { en: 'The flower in its circle.', fr: 'La fleur dans son cercle.' },
        alt: {
            en: 'DeveloPassion symbol for light surfaces',
            fr: 'Symbole DeveloPassion pour les fonds clairs'
        }
    },
    {
        brand: 'knowii',
        file: 'logos/knowii-logo',
        surface: 'dark',
        name: { en: 'Knowii logo', fr: 'Logo Knowii' },
        use: { en: 'It needs a dark background.', fr: 'Il demande un fond sombre.' },
        alt: { en: 'Knowii logo', fr: 'Logo Knowii' }
    },
    {
        brand: 'knowii',
        file: 'logos/knowii-mark',
        surface: 'light',
        name: { en: 'Knowii mark', fr: 'Symbole Knowii' },
        use: { en: 'Transparent background.', fr: 'Fond transparent.' },
        alt: { en: 'Knowii mark', fr: 'Symbole Knowii' }
    }
]

/**
 * The Open Graph image of every page (and the image of the Twitter card): the
 * logo on the Aurora background, 1200 x 630 px, from the social visuals of
 * DeveloPassion. A file of `public/`, not of the kit.
 */
export const SOCIAL_IMAGE = {
    path: '/images/developassion-open-graph-1200x630.png',
    type: 'image/png',
    width: 1200,
    height: 630,
    alt: {
        en: 'The DeveloPassion logo: the turquoise flower in its circle, above the name, on a dark violet background',
        fr: 'Le logo DeveloPassion\u202F: la fleur turquoise dans son cercle, au-dessus du nom, sur un fond violet sombre'
    }
} as const satisfies { path: string; type: string; width: number; height: number; alt: Text }

/** The URL of a file of the kit. */
export function mediaKitHref(file: string): string {
    return `${MEDIA_KIT_FOLDER}/${file}`
}

/** The name of a file, without its folder: "bio-short-en.md". */
export function fileName(file: string): string {
    return file.slice(file.lastIndexOf('/') + 1)
}

/** The other language first or last: the French page lists the French file first. */
export function filesInOrder(files: Text, lang: Lang): readonly { readonly lang: Lang; readonly file: string }[] {
    const order: readonly Lang[] = lang === 'fr' ? ['fr', 'en'] : ['en', 'fr']
    return order.map((code) => ({ lang: code, file: files[code] }))
}
