import { describe, expect, test } from 'bun:test'
import { HOME_QUOTE_MAX, HOME_TESTIMONIAL_COUNT, homeSlots, homeTestimonials, TESTIMONIALS, testimonialGroups } from './testimonials.ts'
import { ITEMS } from './catalog.ts'

describe('the testimonials data', () => {
    test('every testimonial of the feed is kept, with a name and a link', () => {
        expect(TESTIMONIALS.length).toBeGreaterThan(0)
        for (const testimonial of TESTIMONIALS) {
            expect(testimonial.name).not.toBe('')
            expect(testimonial.href).toMatch(/^https:\/\//u)
        }
    })

    test('a product of the catalog gives its catalog name and link, any other the feed values', () => {
        const known = TESTIMONIALS.find((testimonial) => ITEMS.some((item) => item.id === testimonial.productId))
        const item = ITEMS.find((entry) => entry.id === known?.productId)
        expect(known?.name).toBe(item?.name)
        expect(known?.href).toBe(item?.href)
    })

    test('the groups hold every testimonial once, by product', () => {
        const groups = testimonialGroups()
        expect(groups.flatMap((group) => group.testimonials)).toHaveLength(TESTIMONIALS.length)
        expect(new Set(groups.map((group) => group.id)).size).toBe(groups.length)
        for (const group of groups) for (const t of group.testimonials) expect(t.productId).toBe(group.id)
    })

    test('the home page has three slots of short, featured, distinct quotes', () => {
        const slots = homeSlots()
        expect(slots).toHaveLength(HOME_TESTIMONIAL_COUNT)
        const all = slots.flat()
        expect(new Set(all).size).toBe(all.length)
        for (const testimonial of all) {
            expect(testimonial.featured).toBe(true)
            expect(testimonial.quote.length).toBeLessThanOrEqual(HOME_QUOTE_MAX)
        }
        expect(homeTestimonials()).toHaveLength(HOME_TESTIMONIAL_COUNT)
    })
})
