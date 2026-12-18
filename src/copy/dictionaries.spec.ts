import { describe, expect, test } from 'bun:test'
import { checkData, keyDifferences, keyPaths, missingLanguages } from '../data/check.ts'
import { LANGS } from '../i18n/lang.ts'
import { UI } from '../i18n/ui.ts'
import { COPY } from './index.ts'

const DICTIONARIES: Readonly<Record<string, Readonly<Record<string, unknown>>>> = { ui: UI, ...COPY }

/** The `{name}` marks of every text of a dictionary, by key. */
function marks(dictionary: unknown): Record<string, string> {
    const found: Record<string, string> = {}
    for (const key of keyPaths(dictionary)) {
        const value = key
            .split('.')
            .reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], dictionary)
        if (typeof value === 'string') {
            found[key] = [...value.matchAll(/\{(\w+)\}/gu)].map(([mark]) => mark).sort().join(' ')
        }
    }
    return found
}

describe('dictionaries', () => {
    test.each(Object.keys(DICTIONARIES))('%s has the same keys in each language', (name) => {
        const dictionary = DICTIONARIES[name] ?? {}
        expect(keyDifferences(dictionary, name)).toEqual([])
        expect(keyPaths(dictionary['en']).length).toBeGreaterThan(0)
    })

    test.each(Object.keys(DICTIONARIES))('%s has the same {marks} in each language', (name) => {
        const dictionary = DICTIONARIES[name] ?? {}
        const [first, ...others] = LANGS
        for (const lang of others) {
            expect(marks(dictionary[lang])).toEqual(marks(dictionary[first]))
        }
    })

    test('the key check sees a missing and an extra key', () => {
        const problems = keyDifferences({ en: { a: 'x', b: { c: 'y' } }, fr: { a: 'x', d: 'z' } }, 'sample')
        expect(problems).toEqual(['sample.fr: no key b.c', 'sample.en: no key d'])
    })
})

describe('data files', () => {
    test('every text has both languages, except the catalog lines', () => {
        const { errors, warnings } = checkData()
        expect(errors).toEqual([])
        for (const warning of warnings) {
            expect(warning).toMatch(/^catalog\.items\[\d+\]\.line: no fr text$/u)
        }
    })

    test('the language check sees a missing or an empty language', () => {
        expect(missingLanguages({ title: { en: 'Hello' } }, 'sample')).toEqual(['sample.title: no fr text'])
        expect(missingLanguages([{ en: 'Hello', fr: ' ' }], 'list')).toEqual(['list[0]: no fr text'])
        expect(missingLanguages({ title: { en: 'Hello', fr: 'Bonjour' }, href: '/x/' }, 'ok')).toEqual([])
    })
})
