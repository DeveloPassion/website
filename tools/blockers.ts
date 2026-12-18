#!/usr/bin/env bun
/**
 * Lists the facts that the owner must still give: every `[NEED: ...]` marker
 * of the dictionaries (`src/copy/`) and the data files (`src/data/`), made
 * with `need()` (`src/lib/need.ts`). One line for each marker, with its page.
 * Exits 1 while one marker is open, 0 when none is left.
 *
 * Usage: bun run blockers
 */
import { COPY } from '../src/copy/index.ts'
import { DATA } from '../src/data/check.ts'
import { pathOf } from '../src/i18n/routes.ts'
import { findNeeds, needLabel, type FoundNeed } from '../src/lib/need.ts'

/** The open markers, one for each page and fact (a marker shared by both languages counts once). */
export function openNeeds(): FoundNeed[] {
    const found = [
        ...Object.entries(COPY).flatMap(([name, dictionary]) => findNeeds(dictionary, `copy.${name}`)),
        ...Object.entries(DATA).flatMap(([name, value]) => findNeeds(value, `data.${name}`))
    ]
    const seen = new Set<string>()
    return found.filter((entry) => {
        const key = `${entry.page}\n${entry.need}`
        if (seen.has(key)) {
            return false
        }
        seen.add(key)
        return true
    })
}

if (import.meta.main) {
    const needs = openNeeds()
    for (const entry of needs) {
        console.log(`${entry.page} (${pathOf(entry.page, 'en')}): ${needLabel(entry)}  [${entry.path}]`)
    }
    console.log(needs.length === 0 ? 'No open marker.' : `${String(needs.length)} open markers.`)
    process.exit(needs.length === 0 ? 0 : 1)
}
