import { describe, expect, test } from 'bun:test'
import { findNeeds, isNeed, need, needLabel } from '../src/lib/need.ts'
import { openNeeds } from './blockers.ts'

describe('blockers', () => {
    test('a marker is found deep in a dictionary, with its path', () => {
        const marker = need('legal', 'court of the seat')
        expect(findNeeds({ en: { rows: [{ value: marker }] }, fr: { text: 'x' } }, 'sample')).toEqual([
            { need: 'court of the seat', page: 'legal', path: 'sample.en.rows[0].value' }
        ])
        expect(isNeed('court of the seat')).toBe(false)
        expect(needLabel(marker)).toBe('[NEED: court of the seat]')
    })

    test('the open markers name their page, once for both languages', () => {
        const needs = openNeeds()
        const keys = needs.map((entry) => `${entry.page}: ${entry.need}`)
        expect(new Set(keys).size).toBe(keys.length)
        // The court of the register stays open until the owner checks it.
        expect(keys).toContain('legal: court of the seat')
        for (const entry of needs) {
            expect(['legal', 'privacy', 'accessibility']).toContain(entry.page)
        }
    })
})
