// The list of the ecosystem menu (`/ecosystem.json`): its format is a contract
// with the other sites, which read it at their build.

import { describe, expect, test } from 'bun:test'
import { ECOSYSTEM_ITEMS } from '../data/ecosystem.ts'
import { ecosystemList } from './ecosystem.ts'

describe('the ecosystem menu', () => {
    const list = ecosystemList()

    test('starts with the hub, this site', () => {
        expect(list.version).toBe(1)
        expect(list.hub).toBe('https://developassion.be/')
        expect(list.sites[0]).toMatchObject({ id: 'developassion', name: 'DeveloPassion', url: 'https://developassion.be/', hub: true })
        expect(list.sites.filter((site) => site.hub)).toHaveLength(1)
    })

    test('lists the catalog items in their order, after the hub', () => {
        expect(list.sites.slice(1).map((site) => site.id)).toEqual([...ECOSYSTEM_ITEMS])
    })

    test('gives each site a name, an https address and a line in both languages', () => {
        for (const site of list.sites) {
            expect(site.name.trim()).not.toBe('')
            expect(site.url).toStartWith('https://')
            expect(site.line.en.trim()).not.toBe('')
            expect(site.line.fr.trim()).not.toBe('')
            expect(Object.keys(site).sort()).toEqual(['hub', 'id', 'line', 'name', 'url'])
        }
    })

    test('has unique ids and addresses', () => {
        expect(new Set(list.sites.map((site) => site.id)).size).toBe(list.sites.length)
        expect(new Set(list.sites.map((site) => site.url)).size).toBe(list.sites.length)
    })
})
