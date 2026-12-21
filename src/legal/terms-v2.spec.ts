// The text of the terms, version 2: the same sections and words as its PDF file
// (`public/ConditionsGeneralesDeveloPassionV2.pdf`, checked word for word on 2026-12-21).

import { describe, expect, test } from 'bun:test'
import { TERMS_V2_HEADING, TERMS_V2_SECTIONS } from './terms-v2.ts'

const words = (text: string): string[] => text.split(/\s+/u).filter((word) => word !== '')

describe('the text of the terms, version 2', () => {
    test('has the sections of the PDF, which skips section 7', () => {
        expect(TERMS_V2_SECTIONS.map((section) => section.number)).toEqual([
            1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18
        ])
    })

    test('has the words of the PDF', () => {
        const all = [
            ...TERMS_V2_HEADING,
            ...TERMS_V2_SECTIONS.flatMap((section) => [`${String(section.number)}. ${section.title}`, ...section.paragraphs])
        ].flatMap(words)
        expect(all).toHaveLength(2901)
        expect(all.slice(0, 4)).toEqual(['DeveloPassion', 'SRL', 'Conditions', 'générales'])
        expect(all.slice(-3)).toEqual(['judiciaire', 'de', 'Mons.'])
    })

    test('has no empty paragraph and no stray character of the PDF', () => {
        for (const section of TERMS_V2_SECTIONS) {
            expect(section.paragraphs.length).toBeGreaterThan(0)
            for (const paragraph of section.paragraphs) {
                expect(paragraph.trim()).toBe(paragraph)
                expect(paragraph).not.toMatch(/\.0$/u)
            }
        }
    })
})
