import { describe, expect, test } from 'bun:test'
import { FAMILIES, ITEMS } from '../data/catalog.ts'
import { PROFILES } from '../data/profiles.ts'
import { SERVICES } from '../data/services.ts'
import { LANGS } from '../i18n/lang.ts'
import { ANCHORS, ROUTES } from '../i18n/routes.ts'
import { paletteData, paletteEntries, paletteGroups, shortAddress } from './entries.ts'

const ids = (lang: (typeof LANGS)[number]): string[] => paletteEntries(lang).map((entry) => entry.id)

/** The anchors of the pages of this site that an entry may link to. */
const ANCHORS_OF_PAGES: ReadonlySet<string> = new Set(
    LANGS.flatMap((lang) => [
        ...Object.values(ANCHORS).map((anchor) => `${ROUTES.find((route) => route.id === anchor.page)?.[lang]}#${anchor[lang]}`),
        ...SERVICES.map((service) => `${ROUTES.find((route) => route.id === 'services')?.[lang]}#${service.id}`),
        ...FAMILIES.map((family) => `${ROUTES.find((route) => route.id === 'what-i-make')?.[lang]}#${family.id}`)
    ])
)
const PATHS: ReadonlySet<string> = new Set(ROUTES.flatMap((route) => [route.en, route.fr]))

describe('the entries of the palette', () => {
    test('both languages have the same entries, in the same order', () => {
        expect(ids('fr')).toEqual(ids('en'))
        expect(new Set(ids('en')).size).toBe(ids('en').length)
    })

    test.each([...LANGS])('every entry has a name, a group and a target or an action (%s)', (lang) => {
        const groups = new Set(paletteGroups(lang).map((group) => group.id))
        for (const entry of paletteEntries(lang)) {
            expect(entry.name.trim()).not.toBe('')
            expect(groups.has(entry.group)).toBe(true)
            expect(entry.href !== undefined || entry.action !== undefined).toBe(true)
        }
        for (const group of paletteGroups(lang)) expect(group.label.trim()).not.toBe('')
    })

    test.each([...LANGS])('the entries come in the order of the groups, each group in one block (%s)', (lang) => {
        const order = paletteGroups(lang).map((group) => group.id)
        const places = paletteEntries(lang).map((entry) => order.indexOf(entry.group))
        expect(places).toEqual([...places].sort((a, b) => a - b))
    })

    test('the pages, the sections of Work with me, the families and the profiles are all there', () => {
        const all = ids('en')
        for (const route of ROUTES) expect(all).toContain(`page:${route.id}`)
        for (const id of Object.keys(ANCHORS)) expect(all).toContain(`work:${id}`)
        for (const family of FAMILIES) expect(all).toContain(`family:${family.id}`)
        for (const profile of PROFILES) expect(all).toContain(`profile:${profile.id}`)
        for (const action of ['write', 'book', 'language', 'mode-light', 'mode-dark', 'theme']) {
            expect(all).toContain(`action:${action}`)
        }
    })

    test('every catalog item that the catalog page shows is there, with its link', () => {
        const entries = paletteEntries('en')
        for (const item of ITEMS.filter((entry) => entry.shown !== false)) {
            const entry = entries.find((candidate) => candidate.id === `item:${item.id}`)
            expect(entry?.href).toBe(item.href)
            expect(entry?.name).toBe(item.name)
            expect(entry?.group).toBe(`family:${item.family}`)
        }
    })

    test('a service whose switch is off is absent, with its catalog item', () => {
        const off = SERVICES.map((service) => (service.id === 'pkm-coaching' ? { ...service, enabled: false } : service))
        for (const lang of LANGS) {
            const all = paletteEntries(lang, { services: off, items: ITEMS }).map((entry) => entry.id)
            expect(all).not.toContain('service:pkm-coaching')
            expect(all).not.toContain('item:pkm-coaching')
            expect(all).toContain('service:ai-adoption')
        }
        expect(ids('en')).toContain('service:pkm-coaching')
        expect(ids('en')).toContain('item:pkm-coaching')
    })

    test.each([...LANGS])('links are real: a page of the route table, one of its sections, an https address or the email address (%s)', (lang) => {
        for (const entry of paletteEntries(lang)) {
            if (entry.href === undefined) continue
            if (entry.href.startsWith('/')) {
                expect(PATHS.has(entry.href) || ANCHORS_OF_PAGES.has(entry.href)).toBe(true)
                expect(entry.external).toBeUndefined()
            } else if (entry.href.startsWith('mailto:')) {
                expect(entry.href).toMatch(/^mailto:[^@\s]+@[^@\s]+$/u)
            } else {
                expect(new URL(entry.href).protocol).toBe('https:')
                expect(entry.external).toBe(true)
            }
        }
    })

    test('the links of the pages stay in the language of the page', () => {
        for (const lang of LANGS) {
            for (const entry of paletteEntries(lang)) {
                if (entry.href?.startsWith('/') !== true || entry.action === 'language') continue
                expect(entry.href.startsWith('/fr/')).toBe(lang === 'fr')
            }
        }
        expect(paletteEntries('en').find((entry) => entry.action === 'language')?.href).toBe('/fr/')
        expect(paletteEntries('fr').find((entry) => entry.action === 'language')?.href).toBe('/')
    })

    test('a catalog line with no French version is the English line, marked as English', () => {
        const items = [{ ...ITEMS[0]!, line: { en: 'Only English' } }]
        const entry = paletteEntries('fr', { services: SERVICES, items }).find((candidate) => candidate.id === `item:${ITEMS[0]!.id}`)
        expect(entry?.hint).toBe('Only English')
        expect(entry?.hintLang).toBe('en')
    })

    test('the French accents and names stay as they are', () => {
        const fr = paletteEntries('fr')
        expect(fr.find((entry) => entry.id === 'page:about')?.name).toBe('À propos')
        expect(fr.find((entry) => entry.id === 'action:language')?.nameLang).toBe('en')
    })

    test('a profile shows its address without the scheme', () => {
        expect(shortAddress('https://www.linkedin.com/in/sebastiend')).toBe('linkedin.com/in/sebastiend')
        expect(shortAddress('https://www.reddit.com/r/PersonalKnowledgeMgmt/')).toBe('reddit.com/r/PersonalKnowledgeMgmt')
        expect(shortAddress('https://developassion.substack.com')).toBe('developassion.substack.com')
    })

    test('the browser gets the labels of the palette and nothing else of the dictionary', () => {
        const data = paletteData('fr')
        expect(Object.keys(data.labels).sort()).toEqual(['empty', 'input', 'keys', 'label', 'lang', 'list', 'result', 'results'])
        expect(data.labels.lang).toBe('fr')
        expect(JSON.parse(JSON.stringify(data))).toEqual(data)
    })
})
