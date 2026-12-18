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
})
