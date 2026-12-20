import { describe, expect, test } from 'bun:test'
import { HOME_COPY } from '../copy/home.ts'
import {
    ANIMATION_KEY,
    buttonShown,
    initialState,
    labelOf,
    readChoice,
    storeChoice,
    toggled,
    type PauseStorage
} from './pause.ts'

// The pause of the network behind the hero: its state, its stored choice and its labels.

/** A storage in memory, or one that fails as a storage turned off does. */
function memory(fails = false): PauseStorage & { items: Map<string, string> } {
    const items = new Map<string, string>()
    return {
        items,
        getItem: (key) => {
            if (fails) throw new Error('storage off')
            return items.get(key) ?? null
        },
        setItem: (key, value) => {
            if (fails) throw new Error('storage off')
            items.set(key, value)
        }
    }
}

describe('the state', () => {
    test('starts paused only when the reader paused it before', () => {
        expect(initialState('paused')).toBe('paused')
        expect(initialState('running')).toBe('running')
        expect(initialState(null)).toBe('running')
        expect(initialState('anything')).toBe('running')
    })

    test('a click toggles it', () => {
        expect(toggled('running')).toBe('paused')
        expect(toggled('paused')).toBe('running')
    })

    test('the button shows only when the reader allows motion', () => {
        expect(buttonShown(false)).toBe(true)
        expect(buttonShown(true)).toBe(false)
    })
})

describe('the stored choice', () => {
    test('is kept under its key and read back', () => {
        const storage = memory()
        expect(readChoice(() => storage)).toBeNull()
        storeChoice(() => storage, 'paused')
        expect(storage.items.get(ANIMATION_KEY)).toBe('paused')
        expect(initialState(readChoice(() => storage))).toBe('paused')
        storeChoice(() => storage, 'running')
        expect(initialState(readChoice(() => storage))).toBe('running')
    })

    test('a storage that fails, or that cannot be reached, gives no choice and throws nothing', () => {
        const storage = memory(true)
        expect(readChoice(() => storage)).toBeNull()
        expect(() => storeChoice(() => storage, 'paused')).not.toThrow()
        const unreachable = (): PauseStorage => {
            throw new Error('no access')
        }
        expect(readChoice(unreachable)).toBeNull()
        expect(() => storeChoice(unreachable, 'paused')).not.toThrow()
    })
})

describe('the label', () => {
    test.each([
        ['en', 'running', 'Pause the animation'],
        ['en', 'paused', 'Play the animation'],
        ['fr', 'running', "Mettre l'animation en pause"],
        ['fr', 'paused', "Relancer l'animation"]
    ] as const)('in %s, while %s, names what a click does', (lang, state, label) => {
        expect(labelOf(state, HOME_COPY[lang].hero.animation)).toBe(label)
    })
})
