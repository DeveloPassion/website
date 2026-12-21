import { describe, expect, test } from 'bun:test'
import { AVATAR_HUES, hueOf, initials } from './avatar.ts'

describe('the avatar of a person', () => {
    test.each([
        ['Jane Doe', 'JD'],
        ['  jane   van der Berg ', 'JB'],
        ['Madonna', 'M'],
        ['Élodie Ångström', 'ÉÅ'],
        ['@jdoe (Jane)', 'JJ'],
        ['', '?'],
        ['...', '?']
    ])('gives the initials of %s', (name, expected) => {
        expect(initials(name)).toBe(expected)
    })

    test('gives the same hue to the same name, in range', () => {
        expect(hueOf('Jane Doe')).toBe(hueOf(' jane doe '))
        for (const name of ['a', 'Jane Doe', 'Émile Zola', 'x'.repeat(500)]) {
            expect(hueOf(name)).toBeGreaterThanOrEqual(1)
            expect(hueOf(name)).toBeLessThanOrEqual(AVATAR_HUES)
        }
    })

    test('uses every hue across a spread of names', () => {
        const hues = new Set(['Ann', 'Bob', 'Cleo', 'Dan', 'Eve', 'Fay', 'Gus', 'Hal', 'Ida', 'Jon'].map(hueOf))
        expect(hues.size).toBe(AVATAR_HUES)
    })
})
