import { describe, expect, test } from 'bun:test'
import { findNeeds, isNeed, need, needLabel } from '../src/lib/need.ts'
import { findUnconfirmed, openNeeds, openUnconfirmed, pagesOfComponent, type Component } from './blockers.ts'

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

    test('a component shows on its page, the header and the footer on every page', () => {
        expect(pagesOfComponent('WhatIMakePage.astro')).toEqual(['what-i-make'])
        expect(pagesOfComponent('WorkWithMePage.astro')).toEqual(['work-with-me'])
        expect(pagesOfComponent('Footer.astro')).toContain('legal')
        expect(pagesOfComponent('NumberStat.astro')).toEqual([])
    })

    test('an item not confirmed is found with the pages that name it, its id or a list that holds it', () => {
        const data = {
            'numbers.NUMBERS': [
                { id: 'members', label: { en: 'members' }, confirmed: false },
                { id: 'years', label: { en: 'years' }, confirmed: true }
            ],
            'numbers.BAND': ['members'],
            'catalog.FAMILIES': [{ id: 'community', count: { id: 'members' } }],
            'topics.DEALS': [{ text: { en: 'A deal' }, confirmed: false }]
        }
        const files = {
            numbers: { NUMBERS: data['numbers.NUMBERS'], BAND: data['numbers.BAND'], numberById: () => undefined },
            catalog: { FAMILIES: data['catalog.FAMILIES'], itemsOf: () => [] },
            topics: { DEALS: data['topics.DEALS'] }
        }
        const component = (name: string, pages: Component['pages'], source: string): Component => ({ name, pages, source })
        const components = [
            component('HomePage.astro', ['home'], "import { BAND } from '../data/numbers.ts'"),
            component('AboutPage.astro', ['about'], "import { numberById } from '../data/numbers.ts'\nnumberById('members')"),
            component('ServicesPage.astro', ['services'], "import { numberById } from '../data/numbers.ts'\nnumberById('years')"),
            component('WhatIMakePage.astro', ['what-i-make'], "import { itemsOf } from '../data/catalog.ts'"),
            component('WorkWithMePage.astro', ['work-with-me'], "import { DEALS } from '../data/topics.ts'")
        ]
        expect(findUnconfirmed(data, files, components)).toEqual([
            { path: 'numbers.NUMBERS[0]', label: 'members: "members"', pages: ['home', 'about', 'what-i-make'] },
            { path: 'topics.DEALS[0]', label: '"A deal"', pages: ['work-with-me'] }
        ])
    })

    test('the items of the site that are not confirmed name their pages', () => {
        const found = openUnconfirmed()
        for (const entry of found) {
            expect(entry.pages.length, entry.path).toBeGreaterThan(0)
        }
        // While the number of owners is not confirmed, it shows on the home and the About pages.
        const owners = found.find((entry) => entry.label.startsWith('osk-owners'))
        if (owners !== undefined) {
            expect(owners.pages).toEqual(['home', 'about'])
        }
    })
})
