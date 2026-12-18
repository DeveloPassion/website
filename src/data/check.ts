// The check of the data files and the page copy: each text has every
// language, and the copy of each page has the same keys in each language.
// A missing language stops the build, except in a catalog line: there the
// page shows the English line, marked as English, and the check returns a
// warning. The dev server and the build run this check
// (`src/integrations/data-check.ts`); the tests run it too.

import { COPY } from '../copy/index.ts'
import { LANGS } from '../i18n/lang.ts'
import { UI } from '../i18n/ui.ts'
import { FAMILIES, ITEMS } from './catalog.ts'
import { CONTACT } from './contact.ts'
import { LEGAL } from './legal.ts'
import { BIO_FILES, LOGOS, PHOTO } from './media-kit.ts'
import { NUMBERS } from './numbers.ts'
import { PROFILE } from './profile.ts'
import { PROFILES } from './profiles.ts'
import { SERVICES, FORMATS } from './services.ts'
import { PORTAL, SUPPORT } from './support.ts'
import { AUDIENCE, DEALS, DOORS, FEATURE_FORMATS, TOPICS } from './topics.ts'
import { VALUES } from './values.ts'

/** The data files, by the name of the site map. */
export const DATA: Readonly<Record<string, unknown>> = {
    profile: PROFILE,
    contact: CONTACT,
    legal: LEGAL,
    profiles: PROFILES,
    values: VALUES,
    services: { services: SERVICES, formats: FORMATS },
    topics: {
        topics: TOPICS,
        doors: DOORS,
        audience: AUDIENCE,
        deals: DEALS,
        featureFormats: FEATURE_FORMATS
    },
    'media-kit': { photo: PHOTO, bios: BIO_FILES, logos: LOGOS },
    catalog: { families: FAMILIES, items: ITEMS },
    numbers: NUMBERS,
    support: { entries: SUPPORT, portal: PORTAL }
}

export interface CheckResult {
    readonly errors: readonly string[]
    readonly warnings: readonly string[]
}

const LANG_KEYS: readonly string[] = LANGS

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** An object whose keys are all language codes: a text. */
function isText(value: Record<string, unknown>): boolean {
    const keys = Object.keys(value)
    return keys.length > 0 && keys.every((key) => LANG_KEYS.includes(key))
}

/** The paths of the texts under `value` that miss a language, or whose value is empty. */
export function missingLanguages(value: unknown, path: string): string[] {
    if (Array.isArray(value)) {
        return value.flatMap((entry, index) => missingLanguages(entry, `${path}[${String(index)}]`))
    }
    if (!isRecord(value)) {
        return []
    }
    if (isText(value)) {
        return LANGS.filter((lang) => {
            const text = value[lang]
            return typeof text !== 'string' || text.trim() === ''
        }).map((lang) => `${path}: no ${lang} text`)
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

/** Runs the check on the data files and the dictionaries. */
export function checkData(): CheckResult {
    const errors: string[] = []
    const warnings: string[] = []
    for (const [name, value] of Object.entries(DATA)) {
        for (const problem of missingLanguages(value, name)) {
            // A catalog line may lack its French version: the page marks the English line.
            if (/^catalog\.items\[\d+\]\.line: no fr text$/u.test(problem)) {
                warnings.push(problem)
            } else {
                errors.push(problem)
            }
        }
    }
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
        return ITEMS[index]?.id ?? warning
    })
    return `${String(ids.length)} catalog lines have no French version, so the French pages show them in English: ${ids.join(', ')}`
}
