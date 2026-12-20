import { describe, expect, test } from 'bun:test'
import { FAMILIES } from '../data/catalog.ts'
import { roundedOf } from '../data/numbers.ts'
import { FORMATS } from '../data/services.ts'
import { homeValues, valueHome, valueLine, VALUES } from '../data/values.ts'
import { countWord, fillMarks } from '../lib/counts.ts'
import { ABOUT_COPY } from './about.ts'
import { DATA_MARKS } from './data-marks.ts'
import { HOME_COPY } from './home.ts'
import { COPY } from './index.ts'
import { PAGES_COPY } from './pages.ts'
import { SERVICES_COPY } from './services.ts'
import { SUPPORT_COPY } from './support.ts'
import { WHAT_I_MAKE_COPY } from './what-i-make.ts'
import { WORK_WITH_ME_COPY } from './work-with-me.ts'

describe('data marks', () => {
    test('a count is a word from two to twelve, in figures otherwise', () => {
        expect(countWord(4, 'en')).toBe('four')
        expect(countWord(9, 'fr')).toBe('neuf')
        expect(countWord(1, 'en')).toBe('1')
        expect(countWord(13, 'fr')).toBe('13')
    })

    test('a count takes a capital at the start of a sentence only', () => {
        const marks = { counts: { n: 4 }, values: { mail: 'a@b.c' } }
        expect(fillMarks('{n} formats. Every one of these {n}.', 'en', marks)).toBe('Four formats. Every one of these four.')
        expect(fillMarks('Le tout en {n} formats', 'fr', marks)).toBe('Le tout en quatre formats')
        expect(fillMarks('Write to {mail} on {date}', 'en', marks)).toBe('Write to a@b.c on {date}')
    })

    test('the counts follow the data files', () => {
        expect(DATA_MARKS.counts['formatCount']).toBe(FORMATS.length)
        expect(DATA_MARKS.counts['familyCount']).toBe(FAMILIES.length)
    })

    test('the filled copy reads as written', () => {
        expect(HOME_COPY.en.services.formats).toBe('Four fixed formats')
        expect(HOME_COPY.fr.make.title).toBe('Neuf familles, une seule page')
        expect(SERVICES_COPY.en.formats.text).toBe('Every service fits one of these four.')
        expect(SERVICES_COPY.fr.head.lead).toEndWith('Le tout en quatre formats fixes.')
        expect(SUPPORT_COPY.fr.head.lead).toStartWith('Quatre entrées.')
        expect(WHAT_I_MAKE_COPY.en.head.lead).toStartWith('Nine families.')
        expect(WORK_WITH_ME_COPY.fr.head.title).toBe('Trois façons de travailler avec moi')
        expect(ABOUT_COPY.en.values.title).toBe('Nine things I hold to')
        expect(ABOUT_COPY.fr.story.p3).toStartWith("J'ai publié quatre livres\u202F: {typescript}, deux volumes de {devConcepts}")
        expect(PAGES_COPY.en.contact.description).toBe('Write to me at sebastien@developassion.be, or book a 60-minute call.')
        const notes = roundedOf('public-notes')
        const [sharing] = homeValues()
        expect(sharing === undefined ? '' : valueHome(sharing, 'en')).toBe(`I've made ${notes.short.en} of my notes public.`)
        expect(sharing === undefined ? '' : valueHome(sharing, 'fr')).toBe(`Plus de ${notes.plain.fr} de mes notes sont publiques.`)
        const [line] = VALUES
        expect(line === undefined ? '' : valueLine(line, 'en')).toStartWith(`I've made ${notes.short.en} of my notes public on notes.dsebastien.net,`)
        expect(line === undefined ? '' : valueLine(line, 'fr')).toStartWith(`Plus de ${notes.plain.fr} de mes notes sont publiques sur notes.dsebastien.net,`)
        expect(WHAT_I_MAKE_COPY.en.asof['public-notes']).toBe(`${notes.short.en} notes · {date}`)
        expect(WHAT_I_MAKE_COPY.fr.asof['public-notes']).toBe(`${notes.short.fr} notes · {date}`)
        expect(WORK_WITH_ME_COPY.en.sponsor.stats.notesValue).toBe(notes.short.en)
        expect(WORK_WITH_ME_COPY.fr.sponsor.stats.notesValue).toBe(notes.short.fr)
    })

    test('no dictionary keeps a data mark', () => {
        const names = [...Object.keys(DATA_MARKS.counts), ...Object.keys(DATA_MARKS.values)]
        const text = JSON.stringify(COPY)
        for (const name of names) {
            expect(text).not.toContain(`{${name}}`)
        }
    })
})
