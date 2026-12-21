// The check of the data files and the page copy: each text has every
// language, and the copy of each page has the same keys in each language.
// A missing language stops the build, except in a catalog line: there the
// page shows the English line, marked as English, and the check returns a
// warning. The build runs this check, the dev server runs it at its start and
// again when a file of `src/data/`, `src/copy/` or `src/i18n/` changes
// (`src/integrations/data-check.ts`); the tests run it too.
//
// The errors of the sources stop the build too (`sourceProblems()` of
// `src/data/catalog.ts`); their warnings are printed by the integration.
//
// Every export of every data file is checked: the list of files below is
// compared with the files of `src/data/` by `src/data/data.spec.ts`.

import { COPY } from '../copy/index.ts'
import { LANGS } from '../i18n/lang.ts'
import { UI } from '../i18n/ui.ts'
import * as catalog from './catalog.ts'
import * as contact from './contact.ts'
import * as ecosystem from './ecosystem.ts'
import * as legal from './legal.ts'
import * as mediaKit from './media-kit.ts'
import * as numbers from './numbers.ts'
import * as policies from './policies.ts'
import * as profile from './profile.ts'
import * as profiles from './profiles.ts'
import * as services from './services.ts'
import * as support from './support.ts'
import * as testimonials from './testimonials.ts'
import * as topics from './topics.ts'
import * as values from './values.ts'

/** The data files, by file name (no extension). */
export const DATA_FILES: Readonly<Record<string, Readonly<Record<string, unknown>>>> = {
    catalog,
    contact,
    ecosystem,
    legal,
    'media-kit': mediaKit,
    numbers,
    policies,
    profile,
    profiles,
    services,
    support,
    testimonials,
    topics,
    values
}

/** Every exported value of the data files (functions left out), by `file.EXPORT`. */
export const DATA: Readonly<Record<string, unknown>> = Object.fromEntries(
    Object.entries(DATA_FILES).flatMap(([file, exports]) =>
        Object.entries(exports)
            .filter(([, value]) => typeof value !== 'function')
            .map(([name, value]) => [`${file}.${name}`, value])
    )
)

export interface CheckResult {
    readonly errors: readonly string[]
    readonly warnings: readonly string[]
}

const LANG_KEYS: readonly string[] = LANGS

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** An object with a key `en` or `fr`: a text. */
function isText(value: Record<string, unknown>): boolean {
    return LANG_KEYS.some((lang) => lang in value)
}

/**
 * The problems of the texts under `value`: a language that is missing or
 * empty, or a key that is not a language in a text.
 */
export function missingLanguages(value: unknown, path: string): string[] {
    if (Array.isArray(value)) {
        return value.flatMap((entry, index) => missingLanguages(entry, `${path}[${String(index)}]`))
    }
    if (!isRecord(value)) {
        return []
    }
    if (isText(value)) {
        return [
            ...LANGS.filter((lang) => {
                const text = value[lang]
                return typeof text !== 'string' || text.trim() === ''
            }).map((lang) => `${path}: no ${lang} text`),
            ...Object.keys(value)
                .filter((key) => !LANG_KEYS.includes(key))
                .map((key) => `${path}: the key ${key} is not a language`)
        ]
    }
    return Object.entries(value).flatMap(([key, entry]) => missingLanguages(entry, `${path}.${key}`))
}

/** The keys of an object, deep, as paths. Arrays count as values. */
export function keyPaths(value: unknown, path = ''): string[] {
    if (!isRecord(value)) {
        return [path]
    }
    return Object.entries(value).flatMap(([key, entry]) =>
        keyPaths(entry, path === '' ? key : `${path}.${key}`)
    )
}

/** The keys that one language has and the other lacks, for a dictionary with one entry per language. */
export function keyDifferences(dictionary: Readonly<Record<string, unknown>>, name: string): string[] {
    const [first, ...others] = LANGS
    const reference = new Set(keyPaths(dictionary[first]))
    return others.flatMap((lang) => {
        const keys = new Set(keyPaths(dictionary[lang]))
        return [
            ...[...reference].filter((key) => !keys.has(key)).map((key) => `${name}.${lang}: no key ${key}`),
            ...[...keys].filter((key) => !reference.has(key)).map((key) => `${name}.${first}: no key ${key}`)
        ]
    })
}

/** The one problem that is a warning: a catalog line with no French version. */
export const CATALOG_LINE_WARNING = /^catalog\.ITEMS\[\d+\]\.line: no fr text$/u

/** Runs the check on the data files and the dictionaries. */
export function checkData(): CheckResult {
    const errors: string[] = []
    const warnings: string[] = []
    for (const [name, value] of Object.entries(DATA)) {
        for (const problem of missingLanguages(value, name)) {
            // A catalog line may lack its French version: the page marks the English line.
            if (CATALOG_LINE_WARNING.test(problem)) {
                warnings.push(problem)
            } else {
                errors.push(problem)
            }
        }
    }
    // The merge of the catalog with the sources: a feed id that the catalog
    // does not know, a plugin that left the community list, a wrong snapshot.
    errors.push(...catalog.sourceProblems().errors)
    errors.push(...keyDifferences(UI, 'ui'))
    for (const [page, dictionary] of Object.entries(COPY)) {
        errors.push(...keyDifferences(dictionary, `copy.${page}`))
        for (const lang of LANGS) {
            for (const key of keyPaths(dictionary[lang])) {
                const value = key.split('.').reduce<unknown>(
                    (node, part) => (isRecord(node) ? node[part] : undefined),
                    dictionary[lang]
                )
                if (typeof value === 'string' && value.trim() === '') {
                    errors.push(`copy.${page}.${lang}.${key}: empty text`)
                }
            }
        }
    }
    return { errors, warnings }
}

/** The warnings in short: the catalog lines with no French version, in one line. */
export function warningSummary(warnings: readonly string[]): string | undefined {
    if (warnings.length === 0) {
        return undefined
    }
    const ids = warnings.map((warning) => {
        const index = Number(/\[(\d+)\]/u.exec(warning)?.[1] ?? '-1')
        return catalog.ITEMS[index]?.id ?? warning
    })
    return `${String(ids.length)} catalog lines have no French version, so the French pages show them in English: ${ids.join(', ')}`
}
