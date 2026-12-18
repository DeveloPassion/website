import { describe, expect, test } from 'bun:test'
import { paletteData } from './entries.ts'
import { fold, matchEntries, prepare, rankOf, wordsOf, type Matchable } from './match.ts'

const sample: Matchable[] = [
    { group: 'pages', name: 'Accueil' },
    { group: 'pages', name: 'À propos' },
    { group: 'pages', name: 'Mentions légales' },
    { group: 'books', name: 'TypeScript 2', hint: 'A book on the language' },
    { group: 'books', name: 'The Obsidian Search Handbook', hint: 'Search in Obsidian' },
    { group: 'plugins', name: 'Obsidian Kanban Action Planner', hint: 'A plugin' },
    { group: 'actions', name: 'Changer de thème', hint: 'Aurora ou Signal' }
]
const labels: Readonly<Record<string, string>> = { pages: 'Pages', books: 'Livres', plugins: 'Plugins', actions: 'Actions' }
const prepared = prepare(sample, (group) => labels[group] ?? '')
const names = (query: string): string[] => matchEntries(prepared, query).map((entry) => entry.name)

describe('the match of the palette', () => {
    test('case and accents do not count', () => {
        expect(fold('À PROPOS')).toBe('a propos')
        expect(fold('Thème’s')).toBe("theme's")
        expect(names('a propos')).toEqual(['À propos'])
        expect(names('LEGALES')).toEqual(['Mentions légales'])
        expect(names('thème')).toEqual(['Changer de thème'])
    })

    test('every word must match, in any order, in the name, the group or the hint', () => {
        expect(names('handbook obsidian')).toEqual(['The Obsidian Search Handbook'])
        expect(names('obsidian planner')).toEqual(['Obsidian Kanban Action Planner'])
        expect(names('obsidian nothing')).toEqual([])
        expect(names('signal')).toEqual(['Changer de thème'])
        expect(names('livres')).toEqual(['TypeScript 2', 'The Obsidian Search Handbook'])
    })

    test('extra spaces do not count, and no query gives the whole list in its order', () => {
        expect(wordsOf('  a   propos ')).toEqual(['a', 'propos'])
        expect(names('')).toEqual(sample.map((entry) => entry.name))
        expect(names('   ')).toEqual(sample.map((entry) => entry.name))
    })

    test('names first: a word at the start of a word of the name, then in the name, then elsewhere', () => {
        const item = (name: string, hint = ''): { name: string; all: string } => ({
            name: fold(name),
            all: `${fold(name)}\n\n${fold(hint)}`
        })
        expect(rankOf(item('The Obsidian Search Handbook'), ['obs'])).toBe(0)
        expect(rankOf(item('The Obsidian Search Handbook'), ['sidian'])).toBe(1)
        expect(rankOf(item('TypeScript 2', 'Obsidian'), ['obsidian'])).toBe(2)
        expect(rankOf(item('TypeScript 2'), ['obsidian'])).toBeUndefined()
    })

    test('the group of the best match comes first, and a group stays in one block', () => {
        // "search": a book with it in its name comes before the pages; the
        // other book of the group follows it, before the plugin.
        const list: Matchable[] = [
            { group: 'pages', name: 'Home', hint: 'search me' },
            { group: 'books', name: 'TypeScript 2', hint: 'search' },
            { group: 'books', name: 'Search Handbook' },
            { group: 'plugins', name: 'Search plugin' }
        ]
        const found = matchEntries(prepare(list, () => ''), 'search').map((entry) => entry.name)
        expect(found).toEqual(['Search Handbook', 'TypeScript 2', 'Search plugin', 'Home'])
    })

    test('on the real list, a page name wins over the lines that mention it', () => {
        for (const [lang, query, first] of [
            ['fr', 'a propos', 'À propos'],
            ['en', 'contact', 'Contact'],
            ['en', 'obsidian starter kit', 'Obsidian Starter Kit'],
            ['fr', 'mentions legales', 'Mentions légales'],
            ['en', 'books', 'Books'],
            ['en', 'call', 'Book a call']
        ] as const) {
            const data = paletteData(lang)
            const groups = new Map(data.groups.map((group) => [group.id as string, group.label]))
            const found = matchEntries(prepare(data.entries, (group) => groups.get(group) ?? ''), query)
            expect(found[0]?.name).toBe(first)
        }
    })
})
