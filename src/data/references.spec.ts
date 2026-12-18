import { expect, test } from 'bun:test'
import { ITEMS } from './catalog.ts'
import { LEAD_PROOF } from './services.ts'

// A data file that names an item of another file by its id: the id must exist.
test('the proof of the lead service names a catalog item that exists', () => {
    expect(ITEMS.some((item) => item.id === LEAD_PROOF.slidesItem)).toBe(true)
})
