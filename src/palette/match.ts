// The match of the command palette: simple and predictable, for a few
// hundred entries (no index, no typo tolerance).
//
// 1. Case and accents do not count: "a propos" finds "À propos".
// 2. Every typed word must be in the name, the group or the hint of an entry,
//    in any order. A word can be the start or the middle of a word there.
// 3. Names first: an entry whose name holds every word at the start of a word
//    comes first, then an entry whose name holds every word, then the others.
// 4. The groups stay together: a group comes at the place of its best entry,
//    and keeps the order of the data inside each rank. With no query, the list
//    is the data in its order.

/** What the match reads of an entry. */
export interface Matchable {
    readonly name: string
    readonly hint?: string
    readonly group: string
}

/** A text with no case, no accents and one kind of apostrophe. */
export function fold(text: string): string {
    return text
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/[\u2018\u2019\u02bc]/gu, "'")
}

/** The words of a query, folded. */
export function wordsOf(query: string): string[] {
    return fold(query)
        .split(/\s+/u)
        .filter((word) => word !== '')
}

const LETTER = /[\p{L}\p{N}]/u

/** True when `word` starts a word of `text` (both folded). */
function startsAWord(text: string, word: string): boolean {
    for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + 1)) {
        if (at === 0 || !LETTER.test(text.charAt(at - 1))) return true
    }
    return false
}

/** An entry with its folded texts, made once for each list. */
export interface Prepared<T extends Matchable> {
    readonly entry: T
    readonly index: number
    readonly name: string
    readonly all: string
}

/** Folds the texts of the entries once: the match runs at each key. */
export function prepare<T extends Matchable>(
    entries: readonly T[],
    groupLabel: (group: string) => string
): Prepared<T>[] {
    return entries.map((entry, index) => {
        const name = fold(entry.name)
        return {
            entry,
            index,
            name,
            all: `${name}\n${fold(groupLabel(entry.group))}\n${fold(entry.hint ?? '')}`
        }
    })
}

/**
 * The rank of an entry for the words: 0 when every word starts a word of the
 * name, 1 when every word is in the name, 2 when the group or the hint holds
 * a word, `undefined` when a word is nowhere.
 */
export function rankOf(prepared: { readonly name: string; readonly all: string }, words: readonly string[]): number | undefined {
    if (!words.every((word) => prepared.all.includes(word))) return undefined
    if (words.every((word) => startsAWord(prepared.name, word))) return 0
    if (words.every((word) => prepared.name.includes(word))) return 1
    return 2
}

/** The entries that match a query, in the order of the list. */
export function matchEntries<T extends Matchable>(prepared: readonly Prepared<T>[], query: string): T[] {
    const words = wordsOf(query)
    if (words.length === 0) return prepared.map((item) => item.entry)
    const found: { item: Prepared<T>; rank: number }[] = []
    for (const item of prepared) {
        const rank = rankOf(item, words)
        if (rank !== undefined) found.push({ item, rank })
    }
    // The best rank of each group, and the place of its first entry in the data.
    const best = new Map<string, { rank: number; first: number }>()
    for (const { item, rank } of found) {
        const group = item.entry.group
        const seen = best.get(group)
        if (seen === undefined) best.set(group, { rank, first: item.index })
        else if (rank < seen.rank) seen.rank = rank
    }
    return found
        .sort((a, b) => {
            const groupA = best.get(a.item.entry.group)
            const groupB = best.get(b.item.entry.group)
            if (groupA !== undefined && groupB !== undefined && groupA !== groupB) {
                return groupA.rank - groupB.rank || groupA.first - groupB.first
            }
            return a.rank - b.rank || a.item.index - b.item.index
        })
        .map(({ item }) => item.entry)
}
