// The testimonials of my products: the store publishes them (`testimonials.json`),
// the build reads that feed (`src/sources/`) and this file matches each one to the
// catalog. A product that the catalog knows gives its name and its link; for any
// other product the feed values are used. The quotes are in English only: the
// pages mark them `lang="en"`.

import type { Testimonial } from '../sources/parse.ts'
import { SNAPSHOT } from '../sources/snapshot.ts'
import { ITEMS } from './catalog.ts'

export interface ProductTestimonial extends Testimonial {
    /** The name to show: the catalog name, else the feed name. */
    readonly name: string
    /** The link to show: the catalog link, else the feed link. */
    readonly href: string
}

/** Every testimonial, in the order of the feed (featured first, then by product). */
export const TESTIMONIALS: readonly ProductTestimonial[] = SNAPSHOT.testimonials.map((testimonial) => {
    const item = ITEMS.find((entry) => entry.id === testimonial.productId)
    return { ...testimonial, name: item?.name ?? testimonial.productName, href: item?.href ?? testimonial.productUrl }
})

export interface TestimonialGroup {
    readonly id: string
    readonly name: string
    readonly href: string
    readonly testimonials: readonly ProductTestimonial[]
}

/** The testimonials by product, the product with the most featured quotes first, then the most quotes. */
export function testimonialGroups(list: readonly ProductTestimonial[] = TESTIMONIALS): readonly TestimonialGroup[] {
    const byProduct = new Map<string, ProductTestimonial[]>()
    for (const testimonial of list) {
        byProduct.set(testimonial.productId, [...(byProduct.get(testimonial.productId) ?? []), testimonial])
    }
    return [...byProduct.entries()]
        .map(([id, testimonials]) => {
            const first = testimonials[0] as ProductTestimonial
            return { id, name: first.name, href: first.href, testimonials }
        })
        .sort((a, b) => b.testimonials.length - a.testimonials.length || a.name.localeCompare(b.name))
}

/** How many featured testimonials the home page shows. */
export const HOME_TESTIMONIAL_COUNT = 3

/** The longest quote that the home page shows, in characters: the cards stay short. */
export const HOME_QUOTE_MAX = 260

/**
 * The home page shows `HOME_TESTIMONIAL_COUNT` slots. Each slot holds a group
 * of featured, short quotes; the page shows the first of each group, and a
 * small script shows a random one of each group instead. The groups never
 * share a quote, so the three shown are always different. Returns one list for
 * each slot (empty slots left out).
 */
export function homeSlots(list: readonly ProductTestimonial[] = TESTIMONIALS): readonly (readonly ProductTestimonial[])[] {
    const pool = list.filter((testimonial) => testimonial.featured && testimonial.quote.length <= HOME_QUOTE_MAX)
    const slots: ProductTestimonial[][] = Array.from({ length: HOME_TESTIMONIAL_COUNT }, () => [])
    pool.forEach((testimonial, index) => slots[index % HOME_TESTIMONIAL_COUNT]?.push(testimonial))
    return slots.filter((slot) => slot.length > 0)
}

/** The testimonials that the home page shows with no script: the first of each slot. */
export function homeTestimonials(list: readonly ProductTestimonial[] = TESTIMONIALS): readonly ProductTestimonial[] {
    return homeSlots(list).map((slot) => slot[0] as ProductTestimonial)
}
