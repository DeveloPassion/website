import { describe, expect, test } from 'bun:test'
import { formatDate, formatMonth } from './lang.ts'

describe('dates', () => {
    test('a date has the short month by default', () => {
        expect(formatDate('2026-12-20', 'en')).toBe('20 Dec 2026')
        expect(formatDate('2026-12-20', 'fr')).toBe('20 déc. 2026')
        expect(formatDate('2026-12-01', 'fr')).toBe('1 déc. 2026')
        expect(formatDate('2026-12-20', 'en', 'short')).toBe(formatDate('2026-12-20', 'en'))
    })

    test('a date with the long month writes the month in full, and "1er" on the first day of a month in French', () => {
        expect(formatDate('2026-12-20', 'en', 'long')).toBe('20 December 2026')
        expect(formatDate('2026-12-20', 'fr', 'long')).toBe('20 décembre 2026')
        expect(formatDate('2026-12-01', 'en', 'long')).toBe('1 December 2026')
        expect(formatDate('2026-12-01', 'fr', 'long')).toBe('1er décembre 2026')
        expect(formatDate('2027-01-11', 'fr', 'long')).toBe('11 janvier 2027')
        expect(formatDate('2027-01-21', 'fr', 'long')).toBe('21 janvier 2027')
    })

    test('a month is written in full', () => {
        expect(formatMonth('2019-01', 'en')).toBe('January 2019')
        expect(formatMonth('2019-01', 'fr')).toBe('janvier 2019')
    })
})
