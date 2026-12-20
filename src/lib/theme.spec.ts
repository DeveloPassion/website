import { describe, expect, test } from 'bun:test'
import { DEFAULT_DESIGN, designOf, headScript, modeOf, showDesign } from './theme.ts'

describe('mode and theme', () => {
    test('a stored mode wins, then the system, then dark', () => {
        expect(modeOf('light', false)).toBe('light')
        expect(modeOf('dark', true)).toBe('dark')
        expect(modeOf(null, true)).toBe('light')
        expect(modeOf('blue', false)).toBe('dark')
    })

    test('the query wins, then the stored theme, then Aurora', () => {
        expect(designOf('signal', 'aurora')).toBe('signal')
        expect(designOf(null, 'signal')).toBe('signal')
        expect(designOf('knowii', null)).toBe(DEFAULT_DESIGN)
    })

    test('the default theme is the root with no attribute', () => {
        expect(DEFAULT_DESIGN).toBe('aurora')
        expect(showDesign.toString()).toMatch(/['"]aurora['"]/u)
    })

    test('the head script is valid JavaScript with no free name of this module', () => {
        expect(() => new Function(headScript)).not.toThrow()
    })

    test.each([
        ['?mode=light&design=signal', null, 'light', 'signal'],
        ['?mode=dark', 'signal', 'dark', 'signal'],
        ['', 'signal', 'dark', 'signal'],
        ['?design=unknown', null, 'dark', undefined]
    ] as const)('the query %p shows a mode and a theme and stores nothing', (search, storedDesign, mode, design) => {
        const writes: string[] = []
        const storage = {
            getItem: (key: string) => (key === 'design' ? storedDesign : null),
            setItem: (key: string) => writes.push(key),
            removeItem: (key: string) => writes.push(key)
        }
        const root = { dataset: {} as Record<string, string> }
        const page = { documentElement: root, querySelectorAll: () => [] }
        const run = new Function('localStorage', 'location', 'matchMedia', 'document', headScript)
        run(storage, { search }, () => ({ matches: false }), page)
        expect(writes).toEqual([])
        expect(root.dataset['theme']).toBe(mode)
        expect(root.dataset['design']).toBe(design)
    })
})
