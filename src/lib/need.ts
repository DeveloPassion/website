// A fact that the owner must still give: a `[NEED: ...]` marker. A data file
// or a dictionary holds it in place of the missing value, made with `need()`,
// so that `bun run blockers` finds every open marker and the page shows it in
// a visible style. A marker names its page, and its text stays in English in
// both languages.

import type { PageId } from '../i18n/routes.ts'

export interface Need {
    readonly need: string
    readonly page: PageId
}

/** A missing fact of a page. */
export function need(page: PageId, fact: string): Need {
    return { need: fact, page }
}

export function isNeed(value: unknown): value is Need {
    return (
        typeof value === 'object' &&
        value !== null &&
        typeof (value as { need?: unknown }).need === 'string' &&
        typeof (value as { page?: unknown }).page === 'string'
    )
}

/** The marker as the page shows it. */
export function needLabel(value: Need): string {
    return `[NEED: ${value.need}]`
}

export interface FoundNeed extends Need {
    /** Where the marker sits: the name of the data file or dictionary, then the keys. */
    readonly path: string
}

/** Every marker under `value`, deep. */
export function findNeeds(value: unknown, path: string): FoundNeed[] {
    if (isNeed(value)) {
        return [{ ...value, path }]
    }
    if (Array.isArray(value)) {
        return value.flatMap((entry, index) => findNeeds(entry, `${path}[${String(index)}]`))
    }
    if (typeof value === 'object' && value !== null) {
        return Object.entries(value).flatMap(([key, entry]) => findNeeds(entry, `${path}.${key}`))
    }
    return []
}
