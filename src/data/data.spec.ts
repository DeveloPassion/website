import { describe, expect, test } from 'bun:test'
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { SNAPSHOT } from '../sources/snapshot.ts'
import { catalogEntries, FAMILIES, familyCount, ITEMS, itemCount, sourceProblems } from './catalog.ts'
import { DATA, DATA_FILES } from './check.ts'
import { WORK_WITH_ME_COPY } from '../copy/work-with-me.ts'
import { paragraphs } from '../lib/media-kit-files.ts'
import { TEXT_FILES } from './media-kit.ts'
import { HOME_BAND, NUMBER_MARKS, NUMBERS, numberById, numberText, roundedForms } from './numbers.ts'
import { PROFILE } from './profile.ts'
import { PROFILES } from './profiles.ts'
import { enabledServices, FORMATS, SERVICES } from './services.ts'
import { LEARNING_PATHS, SUPPORT } from './support.ts'
import { DOORS } from './topics.ts'
import { homeValues, VALUES } from './values.ts'

describe('data files', () => {
    test('each hand number has a real date of its last check', () => {
        for (const number of NUMBERS) {
            expect(number.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/u)
            expect(Number.isNaN(Date.parse(number.checked))).toBe(false)
        }
        for (const id of HOME_BAND) {
            expect(numberById(id).id).toBe(id)
        }
    })

    test('the owner numbers of the kit and of the community are confirmed, with the date of their count', () => {
        expect(numberById('osk-owners')).toMatchObject({
            value: 1000,
            plus: true,
            label: { en: 'people bought the Obsidian Starter Kit', fr: "personnes ont acheté l'Obsidian Starter Kit" },
            checked: '2026-12-18',
            confirmed: true
        })
        expect(numberById('knowii-members')).toMatchObject({ value: 600, plus: true, checked: '2026-12-20', confirmed: true })
    })

    test('the French label of the Knowii number is the owner\'s: "membres dans la communauté Knowii"', () => {
        expect(numberById('knowii-members').label).toEqual({ en: 'members in the Knowii Community', fr: 'membres dans la communauté Knowii' })
        expect(WORK_WITH_ME_COPY.fr.sponsor.stats.members).toBe('membres dans la communauté Knowii')
        expect(WORK_WITH_ME_COPY.en.sponsor.stats.members).toBe('Knowii Community members')
    })

    test('the newsletter number counts the readers of every channel, confirmed on 2026-12-20', () => {
        expect(numberById('newsletter-readers')).toMatchObject({
            value: 6000,
            plus: true,
            label: { en: 'people read my newsletter', fr: 'personnes lisent ma newsletter' },
            checked: '2026-12-20',
            confirmed: true
        })
    })

    test('the support entry "files" links to the Gumroad library and to Knowii Learning Paths', () => {
        const files = SUPPORT.find((entry) => entry.id === 'files')
        expect(files?.confirmed).toBe(true)
        expect(files?.text.en).toBe(
            "Your files come by email right after the purchase and stay in your Gumroad library, where you can download them again. If you can't find the email, write to me with the email address you used for the purchase. Your online guides and courses are on Knowii Learning Paths."
        )
        expect(files?.text.fr).toBe(
            "Vos fichiers arrivent par e-mail juste après l'achat et restent dans votre bibliothèque Gumroad, où vous pouvez les télécharger à nouveau. Si vous ne trouvez pas l'e-mail, écrivez-moi en indiquant l'adresse e-mail utilisée pour l'achat. Vos guides et vos cours en ligne sont sur Knowii Learning Paths."
        )
        expect(files?.links).toEqual([
            { label: { en: 'Open your Gumroad library', fr: 'Ouvrir votre bibliothèque Gumroad' }, href: 'https://gumroad.com/library' },
            { label: { en: 'learn.knowii.net', fr: 'learn.knowii.net' }, href: LEARNING_PATHS }
        ])
    })

    test('the bios of the profile are the bios of the media kit files', () => {
        for (const lang of ['en', 'fr'] as const) {
            expect([PROFILE.bio.short[lang]]).toEqual(paragraphs(TEXT_FILES.bioShort[lang], lang))
            expect(PROFILE.bio.long.map((paragraph) => paragraph[lang])).toEqual(paragraphs(TEXT_FILES.bioLong[lang], lang))
        }
    })

    test('the catalog merges with the snapshot of the sources with no error', () => {
        expect(sourceProblems().errors).toEqual([])
    })

    test('store items and plugins take their name and link from the sources', () => {
        const products = new Map(SNAPSHOT.store.map((product) => [product.id, product]))
        for (const entry of catalogEntries()) {
            const item = ITEMS.find((candidate) => candidate.id === entry.id)
            if (entry.from === 'store' && item !== undefined) {
                expect(item.name).toBe(entry.name ?? products.get(entry.id)?.name ?? '')
                expect(item.href).toBe(products.get(entry.id)?.href ?? '')
            }
            if (entry.from === 'obsidian') {
                expect(SNAPSHOT.plugins.map((plugin) => `https://github.com/${plugin.repo}`)).toContain(item?.href ?? '')
            }
        }
    })

    test('a computed number has its source and the date of the sources', () => {
        for (const id of ['obsidian-plugins', 'github-repositories', 'public-notes', 'books'] as const) {
            expect(numberById(id).source).toBeDefined()
            expect(numberById(id).checked).toBe(SNAPSHOT.fetchedAt)
            expect(numberById(id).confirmed).toBe(true)
        }
        expect(numberById('obsidian-plugins').value).toBe(SNAPSHOT.plugins.length)
        expect(numberById('github-repositories').value).toBe(SNAPSHOT.githubPublicRepos)
        expect(numberById('public-notes').value).toBe(SNAPSHOT.publicNotes)
        for (const number of NUMBERS.filter((entry) => entry.source === undefined)) {
            expect(number.checked).not.toBe('')
        }
    })

    test('a rounded count is a floor: to the ten thousand, to the thousand below 10,000', () => {
        const nnbsp = '\u202F'
        const cases: readonly [number, string, string, string, string][] = [
            [21_683, '20K+', `20${nnbsp}000+`, '20,000', `20${nnbsp}000`],
            [20_000, '20K+', `20${nnbsp}000+`, '20,000', `20${nnbsp}000`],
            [29_999, '20K+', `20${nnbsp}000+`, '20,000', `20${nnbsp}000`],
            [30_000, '30K+', `30${nnbsp}000+`, '30,000', `30${nnbsp}000`],
            [9500, '9K+', `9${nnbsp}000+`, '9,000', `9${nnbsp}000`],
            [999, '999', '999', '999', '999']
        ]
        for (const [count, shortEn, shortFr, plainEn, plainFr] of cases) {
            expect(roundedForms(count), String(count)).toEqual({ short: { en: shortEn, fr: shortFr }, plain: { en: plainEn, fr: plainFr } })
        }
    })

    test('the public notes show rounded, from the snapshot, and the marks of the copy are their forms', () => {
        const notes = numberById('public-notes')
        expect(notes.rounded).toEqual(roundedForms(SNAPSHOT.publicNotes))
        expect(numberText(notes, 'en')).toBe(roundedForms(SNAPSHOT.publicNotes).short.en)
        expect(NUMBER_MARKS['publicNotes']).toEqual(roundedForms(SNAPSHOT.publicNotes).short)
        expect(NUMBER_MARKS['publicNotesPlain']).toEqual(roundedForms(SNAPSHOT.publicNotes).plain)
    })

    test('the plugins family is named "Obsidian plugins", and its id is still the anchor "plugins"', () => {
        const plugins = FAMILIES.find((family) => family.id === 'plugins')
        expect(plugins?.name).toEqual({ en: 'Obsidian plugins', fr: 'Plugins Obsidian' })
    })

    test('the home tile of the plugins family does not repeat its title', () => {
        const plugins = FAMILIES.find((family) => family.id === 'plugins')
        expect(plugins?.blurb).toEqual({
            en: 'Free and open source, in the official community directory.',
            fr: "Gratuits et open source, dans l'annuaire officiel de la communauté."
        })
    })

    test('the Products family counts the products of the store feed, not the items it lists', () => {
        const products = FAMILIES.find((family) => family.id === 'products')
        expect(products?.count).toEqual({ from: 'store' })
        expect(products === undefined ? 0 : familyCount(products)).toBe(SNAPSHOT.store.length)
        expect(SNAPSHOT.store.length).toBeGreaterThan(itemCount('products'))
    })

    test('the number of books is the count of the Books family', () => {
        expect(itemCount('books')).toBe(numberById('books').value)
    })

    test('an item on hold shows no number', () => {
        for (const item of ITEMS.filter((entry) => entry.status === 'on-hold')) {
            expect(item.line.en).not.toMatch(/\d|weekly|monthly|daily|regular/iu)
        }
    })

    test('ids are unique and each item is in a family', () => {
        const ids = ITEMS.map((item) => item.id)
        expect(new Set(ids).size).toBe(ids.length)
        const families = FAMILIES.map((family) => family.id)
        for (const item of ITEMS) {
            expect(families).toContain(item.family)
        }
        expect(new Set(PROFILES.map((profile) => profile.id)).size).toBe(PROFILES.length)
    })

    test('a switched off service shows nowhere', () => {
        expect(enabledServices().every((service) => service.enabled)).toBe(true)
        expect(SERVICES.filter((service) => service.lead)).toHaveLength(1)
        const formats = FORMATS.map((format) => format.id)
        for (const service of SERVICES) {
            for (const format of service.formats) {
                expect(formats).toContain(format)
            }
        }
    })

    test('nine values, three of them on the home page, and three doors', () => {
        expect(VALUES).toHaveLength(9)
        expect(homeValues()).toHaveLength(3)
        expect(DOORS).toHaveLength(3)
    })

    test('the footer shows the eight official profiles', () => {
        expect(PROFILES.filter((profile) => profile.footer)).toHaveLength(8)
    })

    test('the data check reads every data file and every export of it', async () => {
        const files = readdirSync(fileURLToPath(new URL('.', import.meta.url)))
            .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts') && file !== 'check.ts')
            .map((file) => file.slice(0, -'.ts'.length))
            .sort()
        expect(Object.keys(DATA_FILES).sort()).toEqual(files)
        for (const file of files) {
            const exports = (await import(`./${file}.ts`)) as Record<string, unknown>
            for (const [name, value] of Object.entries(exports)) {
                if (typeof value !== 'function') {
                    expect(DATA[`${file}.${name}`], `${file}.${name}`).toBe(value)
                }
            }
        }
    })
})
