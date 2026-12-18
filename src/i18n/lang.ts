// The languages of the site. English is at the root, French under `/fr/`.

export const LANGS = ['en', 'fr'] as const

export type Lang = (typeof LANGS)[number]

export const DEFAULT_LANG: Lang = 'en'

/** A text in each language. The compiler and the data check refuse a text with a language missing. */
export type Text = Readonly<Record<Lang, string>>

/**
 * A text whose French version may be missing: catalog lines only. The page
 * shows the English line, marked as English, and the build prints a warning.
 */
export type PartialText = Readonly<{ en: string; fr?: string }>

/** The name of each language in that language: the accessible name of the language links. */
export const LANG_NAMES: Readonly<Record<Lang, string>> = { en: 'English', fr: 'Français' }

/** The locale of the number and date formats of each language. */
export const LOCALE: Readonly<Record<Lang, string>> = { en: 'en-GB', fr: 'fr-BE' }

/** The Open Graph locale of each language. */
export const OG_LOCALE: Readonly<Record<Lang, string>> = { en: 'en_GB', fr: 'fr_BE' }

/** The other language: the target of the language switcher. */
export function otherLang(lang: Lang): Lang {
    return lang === 'en' ? 'fr' : 'en'
}

/** A number in the format of a language, with a plus sign when the number is a floor. */
export function formatNumber(value: number, lang: Lang, plus = false): string {
    return new Intl.NumberFormat(LOCALE[lang]).format(value) + (plus ? '+' : '')
}

/** A date (`YYYY-MM-DD`) in the short format of a language: "16 Dec 2026", "16 déc. 2026". */
export function formatDate(date: string, lang: Lang): string {
    return new Intl.DateTimeFormat(LOCALE[lang], {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC'
    }).format(new Date(`${date}T00:00:00Z`))
}

/** A month (`YYYY-MM`) in words: "January 2019", "janvier 2019". */
export function formatMonth(month: string, lang: Lang): string {
    return new Intl.DateTimeFormat(LOCALE[lang], {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    }).format(new Date(`${month}-01T00:00:00Z`))
}
