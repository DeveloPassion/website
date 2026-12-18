// French typography of every French text of the copy (`src/copy`, with the
// labels of the shell) and of the data files (`src/data`): a narrow no-break
// space (U+202F) before `; : ? !` and as the separator inside numbers, and a
// no-break space (U+00A0) inside « ». Rule 3 of `documentation/copy/README.md`.

import { describe, expect, test } from 'bun:test'
import { DATA } from '../data/check.ts'
import { UI } from '../i18n/ui.ts'
import { COPY } from './index.ts'

const NARROW = '\u202F'
const NO_BREAK = '\u00A0'

/**
 * French texts that the other builder of the first release still has to fix
 * on its branch (profile, values, and the page descriptions of its pages).
 * Empty this list when the branches merge: the last test fails on a path
 * that passes, so that the list cannot grow old.
 */
const PENDING: readonly string[] = [
    'data.profile.bio.short.fr',
    'data.profile.bio.long[2].fr',
    'data.values[0].line.fr',
    'data.values[0].home.fr',
    'copy.pages.fr.what-i-make.description',
    'copy.pages.fr.legal.description'
]

/** The problems of the typography of one French text. */
export function frenchTypography(text: string): string[] {
    const problems: string[] = []
    const bare = text.replace(/\bhttps?:\/\/\S+/gu, '')
    for (const match of bare.matchAll(/(.)?([;:?!])/gu)) {
        if (match[1] !== NARROW) {
            problems.push(`no narrow no-break space before "${match[2] ?? ''}"`)
        }
    }
    if (/\d[ \u00A0]\d{3}(?!\d)/u.test(bare)) {
        problems.push('a number with a space that is not a narrow no-break space')
    }
    if (/«(?!\u00A0)|(?<!\u00A0)»/u.test(bare)) {
        problems.push('« » without a no-break space inside')
    }
    return problems
}

/** Every French text under `value`, with its path: the `fr` entries, or every text under them. */
function frenchTexts(value: unknown, path: string, french = false): [string, string][] {
    if (typeof value === 'string') {
        return french ? [[path, value]] : []
    }
    if (Array.isArray(value)) {
        return value.flatMap((entry, index) => frenchTexts(entry, `${path}[${String(index)}]`, french))
    }
    if (typeof value === 'object' && value !== null) {
        return Object.entries(value).flatMap(([key, entry]) =>
            frenchTexts(entry, `${path}.${key}`, french || key === 'fr')
        )
    }
    return []
}

const TEXTS = [
    ...frenchTexts(DATA, 'data'),
    ...frenchTexts(COPY, 'copy'),
    ...frenchTexts({ fr: UI.fr }, 'ui')
]

describe('French typography', () => {
    test('the check finds the French texts', () => {
        expect(TEXTS.length).toBeGreaterThan(100)
        expect(TEXTS.some(([path]) => path.startsWith('data.'))).toBe(true)
        expect(TEXTS.some(([path]) => path.startsWith('copy.'))).toBe(true)
        expect(TEXTS.some(([path]) => path.startsWith('ui.'))).toBe(true)
    })

    test('every French text of the copy and the data files follows the rules', () => {
        const found = TEXTS.filter(([path]) => !PENDING.includes(path)).flatMap(([path, text]) =>
            frenchTypography(text).map((problem) => `${path}: ${problem}`)
        )
        expect(found).toEqual([])
    })

    test('the list of pending texts holds only texts that still break the rules', () => {
        const fixed = PENDING.filter((path) => {
            const entry = TEXTS.find(([textPath]) => textPath === path)
            return entry === undefined || frenchTypography(entry[1]).length === 0
        })
        expect(fixed).toEqual([])
    })

    test.each([
        ['Bientôt :', 1],
        ['Bientôt:', 1],
        [`Bientôt${NARROW}:`, 0],
        [`Une idée${NARROW}? Écrivez-moi${NARROW}!`, 0],
        ['Plus de 2 000 personnes', 1],
        [`Plus de 2${NO_BREAK}000 personnes`, 1],
        [`Plus de 2${NARROW}000 personnes`, 0],
        ['Il dit « oui »', 1],
        [`Il dit «${NO_BREAK}oui${NO_BREAK}»`, 0],
        ['Voir https://www.dsebastien.net/now/?a=1', 0]
    ])('the check sees the problems of "%s"', (text, count) => {
        expect(frenchTypography(text)).toHaveLength(count)
    })
})
