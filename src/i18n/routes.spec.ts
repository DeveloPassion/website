import { describe, expect, test } from 'bun:test'
import { PAGES_COPY } from '../copy/pages.ts'
import { LANGS } from './lang.ts'
import { ANCHORS, anchorHref, pathOf, routeOfPath, ROUTES } from './routes.ts'

describe('route table', () => {
    test('each page has an English and a French path', () => {
        for (const route of ROUTES) {
            expect(route.en).toMatch(/^\/([a-z0-9-]+\/)*$/u)
            expect(route.fr).toMatch(/^\/fr\/([a-z0-9-]+\/)*$/u)
            expect(route.en.startsWith('/fr/')).toBe(false)
        }
    })

    test('no page id and no path shows twice', () => {
        const ids = ROUTES.map((route) => route.id)
        const paths = ROUTES.flatMap((route) => [route.en, route.fr])
        expect(new Set(ids).size).toBe(ids.length)
        expect(new Set(paths).size).toBe(paths.length)
    })

    test('the home page is at the root and at /fr/', () => {
        expect(pathOf('home', 'en')).toBe('/')
        expect(pathOf('home', 'fr')).toBe('/fr/')
    })

    test('a path leads back to its page and language', () => {
        for (const route of ROUTES) {
            for (const lang of LANGS) {
                expect(routeOfPath(route[lang])).toEqual({ id: route.id, lang })
            }
        }
        expect(routeOfPath('/team/')).toBeUndefined()
    })

    test('the anchors of each section exist in both languages, with no duplicate on a page', () => {
        for (const lang of LANGS) {
            const anchors = Object.values(ANCHORS).map((anchor) => `${anchor.page}#${anchor[lang]}`)
            expect(new Set(anchors).size).toBe(anchors.length)
        }
        expect(anchorHref('feature-me', 'en')).toBe('/work-with-me/#feature-me')
        expect(anchorHref('feature-me', 'fr')).toBe('/fr/travailler-avec-moi/#me-inviter')
    })

    test('each page has a title and a description in each language', () => {
        for (const lang of LANGS) {
            expect(Object.keys(PAGES_COPY[lang]).sort()).toEqual(ROUTES.map((route) => route.id).sort())
        }
    })
})
