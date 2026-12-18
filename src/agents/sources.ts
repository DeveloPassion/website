// What the files for agents read: the services and the catalog items, which
// the tests replace to switch a service off, and the rules that every file
// for agents follows.
//
// 1. A service whose switch is off is nowhere: the files read the services
//    through `enabledServices()`, and a catalog item that is also a service
//    (`SERVICE_ITEMS` of the palette) drops out with it.
// 2. A fact that is still a `[NEED: ...]` marker is left out.
// 3. A number or a line with `confirmed: false` is never given as a fact:
//    the Markdown form keeps it in its place with the mark "not confirmed"
//    (so that it mirrors the page), `/mcp` gives it with `confirmed: false`,
//    and `/llms.txt` and the structured data leave it out.

import { ITEMS, type Item } from '../data/catalog.ts'
import { numberById, numberText, type HandNumber, type NumberId } from '../data/numbers.ts'
import { enabledService, SERVICES, type Service } from '../data/services.ts'
import { AGENTS_COPY } from '../copy/agents.ts'
import { formatDate, type Lang } from '../i18n/lang.ts'
import { SERVICE_ITEMS } from '../palette/entries.ts'

export interface AgentSources {
    readonly services: readonly Service[]
    readonly items: readonly Item[]
}

export const DEFAULT_SOURCES: AgentSources = { services: SERVICES, items: ITEMS }

/** The catalog items that agents get: an item that is also a service shows only when its service is on. */
export function agentItems(sources: AgentSources = DEFAULT_SOURCES): readonly Item[] {
    return sources.items.filter((item) => {
        const service = SERVICE_ITEMS[item.id]
        return service === undefined || enabledService(service, sources.services) !== undefined
    })
}

/** A hand number for an agent: its value in words of a language, its date, and whether it is confirmed. */
export interface NumberFact {
    readonly id: NumberId
    readonly value: number
    readonly text: string
    readonly checked: string
    readonly date: string
    readonly confirmed: boolean
}

export function numberFact(id: NumberId, lang: Lang, plus?: boolean): NumberFact {
    const number: HandNumber = numberById(id)
    return {
        id,
        value: number.value,
        // A count that the copy shows rounded keeps its exact value, with its short form as text.
        text: numberText(number, lang, plus),
        checked: number.checked,
        date: formatDate(number.checked, lang),
        confirmed: number.confirmed
    }
}

/** The mark that follows a fact that is not confirmed, in a language: " (not confirmed)". */
export function unconfirmedMark(lang: Lang): string {
    return ` (${AGENTS_COPY[lang].notConfirmed})`
}

/** A text with the mark "not confirmed" when it is not confirmed. */
export function marked(text: string, confirmed: boolean, lang: Lang): string {
    return confirmed ? text : `${text}${unconfirmedMark(lang)}`
}
