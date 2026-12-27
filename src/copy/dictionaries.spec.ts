import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { CATALOG_LINE_WARNING, checkData, keyDifferences, keyPaths, missingLanguages } from '../data/check.ts'
import { LANGS } from '../i18n/lang.ts'
import { UI } from '../i18n/ui.ts'
import { BIO_FILES } from '../data/media-kit.ts'
import { PROFILE } from '../data/profile.ts'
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

/** The length of every list of a dictionary, by key: the key check counts a list as one value. */
function listLengths(value: unknown, path = ''): Record<string, number> {
    if (Array.isArray(value)) {
        return { [path]: value.length }
    }
    if (typeof value !== 'object' || value === null) {
        return {}
    }
    return Object.assign({}, ...Object.entries(value).map(([key, entry]) => listLengths(entry, path === '' ? key : `${path}.${key}`))) as Record<
        string,
        number
    >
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

    test.each(Object.keys(DICTIONARIES))('%s has lists of the same length in each language', (name) => {
        const dictionary = DICTIONARIES[name] ?? {}
        const [first, ...others] = LANGS
        for (const lang of others) {
            expect(listLengths(dictionary[lang])).toEqual(listLengths(dictionary[first]))
        }
    })

    test('the key check sees a missing and an extra key', () => {
        const problems = keyDifferences({ en: { a: 'x', b: { c: 'y' } }, fr: { a: 'x', d: 'z' } }, 'sample')
        expect(problems).toEqual(['sample.fr: no key b.c', 'sample.en: no key d'])
    })
})

describe('the three roles', () => {
    // The roles are a list with one "and": the old form had two
    // ("an AI and knowledge management expert and a software architect").
    const OLD_FORMS = [
        /AI and knowledge management expert/u,
        /expert and a software architect/u,
        /IA et en gestion des connaissances/u,
        /connaissances, et architecte/u,
        // Knowledge management first was the order from 2026-12-20 to 2026-12-27 (AI first since then).
        /a knowledge management expert, AI expert/u,
        /expert en gestion des connaissances, expert en IA/u
    ]
    const bio = (file: string): string => readFileSync(fileURLToPath(new URL(`../../public/media-kit/${file}`, import.meta.url)), 'utf8')
    const bioFiles = Object.values(BIO_FILES).map((files) => ({ en: bio(files.en), fr: bio(files.fr) }))
    const texts = [...Object.values(DICTIONARIES), PROFILE, ...bioFiles].map((value) => JSON.stringify(value))

    test.each(OLD_FORMS.map((form) => [form.source, form] as const))('no page dictionary and no bio holds "%s"', (_, form) => {
        for (const text of texts) {
            expect(text).not.toMatch(form)
        }
    })

    test('the bios start with the three roles', () => {
        for (const files of bioFiles) {
            expect(files.en).toStartWith('Sébastien Dubois is an AI expert, knowledge management expert and software architect from Belgium')
            expect(files.fr).toStartWith('Sébastien Dubois est expert en IA, expert en gestion des connaissances et architecte logiciel.')
        }
    })
})

describe('data files', () => {
    test('every text has both languages, except the catalog lines', () => {
        const { errors, warnings } = checkData()
        expect(errors).toEqual([])
        for (const warning of warnings) {
            expect(warning).toMatch(CATALOG_LINE_WARNING)
        }
    })

    test('the language check sees a missing or an empty language', () => {
        expect(missingLanguages({ title: { en: 'Hello' } }, 'sample')).toEqual(['sample.title: no fr text'])
        expect(missingLanguages([{ en: 'Hello', fr: ' ' }], 'list')).toEqual(['list[0]: no fr text'])
        expect(missingLanguages({ title: { en: 'Hello', fr: 'Bonjour' }, href: '/x/' }, 'ok')).toEqual([])
    })

    test('an object with one language is a text: a missing language or another key is an error', () => {
        expect(missingLanguages({ title: { fr: 'Bonjour' } }, 'sample')).toEqual(['sample.title: no en text'])
        expect(missingLanguages({ title: { en: 'Hello', fr: 'Bonjour', de: 'Hallo' } }, 'sample')).toEqual([
            'sample.title: the key de is not a language'
        ])
        expect(missingLanguages({ title: { en: 'Hello', note: 'x' } }, 'sample')).toEqual([
            'sample.title: no fr text',
            'sample.title: the key note is not a language'
        ])
        expect(missingLanguages({ title: { en: 'Hello', fr: 3 } }, 'sample')).toEqual(['sample.title: no fr text'])
    })
})
