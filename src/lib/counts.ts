// The counts of the copy in words ("four fixed formats", "Neuf familles"),
// and the fill of the marks that come from the data files in a dictionary.

import { formatNumber, type Lang, type Text } from '../i18n/lang.ts'

const WORDS: Readonly<Record<Lang, readonly string[]>> = {
    en: ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
    fr: ['', '', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze']
}

/** A count in words from two to twelve, in figures otherwise (one has a gender in French). */
export function countWord(count: number, lang: Lang): string {
    const word = Number.isInteger(count) ? WORDS[lang][count] : undefined
    return word === undefined || word === '' ? formatNumber(count, lang) : word
}

/** The marks that the data files fill: counts (written in words), and values, the same in each language or one for each. */
export interface DataMarks {
    readonly counts: Readonly<Record<string, number>>
    readonly values: Readonly<Record<string, string | number | Text>>
}

/** A text with its data marks filled. A count at the start of a sentence takes a capital. Other marks stay. */
export function fillMarks(text: string, lang: Lang, marks: DataMarks): string {
    return text.replace(/\{(\w+)\}/gu, (mark, name: string, offset: number) => {
        const count = marks.counts[name]
        if (count !== undefined) {
            const word = countWord(count, lang)
            const sentenceStart = /(?:^|[.!?]\s+)$/u.test(text.slice(0, offset))
            return sentenceStart ? word.charAt(0).toUpperCase() + word.slice(1) : word
        }
        const value = marks.values[name]
        if (value === undefined) return mark
        return typeof value === 'object' ? value[lang] : String(value)
    })
}

/** A dictionary with one entry per language, with the data marks of every text filled. */
export function fillDictionary<T>(dictionary: Readonly<Record<Lang, T>>, marks: DataMarks): Readonly<Record<Lang, T>> {
    const walk = (value: unknown, lang: Lang): unknown => {
        if (typeof value === 'string') return fillMarks(value, lang, marks)
        if (Array.isArray(value)) return value.map((entry: unknown) => walk(entry, lang))
        if (typeof value === 'object' && value !== null) {
            return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, walk(entry, lang)]))
        }
        return value
    }
    return { en: walk(dictionary.en, 'en') as T, fr: walk(dictionary.fr, 'fr') as T }
}
