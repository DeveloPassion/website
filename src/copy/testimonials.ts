// The copy of the testimonials page and of the testimonials block of the home
// page, in each language: the final text of `documentation/copy/testimonials.*.md`.
// The quotes themselves are not here: they come from the store (`src/data/testimonials.ts`)
// and stay in English. `{product}` marks a product name that the page puts in.

import type { Lang } from '../i18n/lang.ts'
import { fillCopy } from './data-marks.ts'

const en = {
    head: {
        eyebrow: 'Testimonials',
        title: 'What people say about what I make',
        lead: 'The words of people who bought my products, joined the Knowii Community or used my free resources.'
    },
    jump: {
        label: 'Jump to a product'
    },
    group: {
        label: 'Words about {product}',
        product: 'See the product',
        productLabel: 'See the product: {product}'
    },
    quote: {
        source: 'See the source'
    },
    home: {
        eyebrow: 'Testimonials',
        title: 'In their own words',
        lead: 'A few quotes, picked at random.',
        more: 'Read all the testimonials',
        shuffle: 'Show other testimonials'
    },
    agents: {
        page: 'Quotes from people who bought my products, used my free resources or joined the Knowii Community, grouped by product. The quotes are in English, with a link to each product and, when there is one, to the source.',
        home: 'A few quotes from customers and members. All of them are on the testimonials page.'
    }
}

export type TestimonialsCopy = typeof en

const fr: TestimonialsCopy = {
    head: {
        eyebrow: 'Témoignages',
        title: 'Ce que les gens disent de ce que je crée',
        lead: 'Les mots de personnes qui ont acheté mes produits, rejoint la Knowii Community ou utilisé mes ressources gratuites. Les citations restent en anglais, la langue dans laquelle elles ont été écrites.'
    },
    jump: {
        label: 'Aller à un produit'
    },
    group: {
        label: 'Témoignages sur {product}',
        product: 'Voir le produit',
        productLabel: 'Voir le produit\u202F: {product}'
    },
    quote: {
        source: 'Voir la source'
    },
    home: {
        eyebrow: 'Témoignages',
        title: 'Avec leurs propres mots',
        lead: 'Quelques citations, tirées au hasard. Elles restent en anglais.',
        more: 'Lire tous les témoignages',
        shuffle: "Afficher d'autres témoignages"
    },
    agents: {
        page: "Des citations de personnes qui ont acheté mes produits, utilisé mes ressources gratuites ou rejoint la Knowii Community, groupées par produit. Les citations sont en anglais, avec un lien vers chaque produit et, quand elle existe, vers la source.",
        home: 'Quelques citations de clients et de membres. Toutes sont sur la page des témoignages.'
    }
}

export const TESTIMONIALS_COPY: Readonly<Record<Lang, TestimonialsCopy>> = fillCopy({ en, fr })
