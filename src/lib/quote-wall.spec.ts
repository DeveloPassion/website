import { afterEach, describe, expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import { startReveal, startStrip, type Environment } from './quote-wall.ts'

const windows: Window[] = []
afterEach(async () => {
    for (const window of windows.splice(0)) await window.happyDOM.close()
})

function page(html: string): Document {
    const window = new Window({ url: 'https://developassion.be/' })
    windows.push(window)
    const document = window.document as unknown as Document
    document.body.innerHTML = html
    return document
}

function environment(reduced: boolean, seen: Element[][] = []): Environment {
    const store = new Map<string, string>()
    return {
        reducedMotion: () => reduced,
        observer: (callback) => ({
            observe: (el) => {
                seen.push([el])
                callback([])
            },
            disconnect: () => undefined
        }),
        storage: () => ({ getItem: (key) => store.get(key) ?? null, setItem: (key, value) => void store.set(key, value) })
    }
}

describe('the entrance of the cards', () => {
    test('marks the cards already reached, then the wall, and observes the others', () => {
        const document = page('<div data-wall><i data-reveal></i><i data-reveal></i></div>')
        const wall = document.querySelector('[data-wall]') as HTMLElement
        const [first, second] = [...wall.querySelectorAll('[data-reveal]')] as HTMLElement[]
        ;(first as HTMLElement).getBoundingClientRect = () => ({ top: 10 }) as DOMRect
        ;(second as HTMLElement).getBoundingClientRect = () => ({ top: 5000 }) as DOMRect
        const seen: Element[][] = []
        expect(startReveal(wall, environment(false, seen), 800)).toBe(true)
        expect(first?.hasAttribute('data-in')).toBe(true)
        expect(second?.hasAttribute('data-in')).toBe(false)
        expect(wall.hasAttribute('data-reveal-ready')).toBe(true)
        expect(seen).toHaveLength(1)
    })

    test('does nothing, and hides nothing, when the reader asks for less motion', () => {
        const document = page('<div data-wall><i data-reveal></i></div>')
        const wall = document.querySelector('[data-wall]') as HTMLElement
        expect(startReveal(wall, environment(true), 800)).toBe(false)
        expect(wall.hasAttribute('data-reveal-ready')).toBe(false)
    })

    test('does nothing without an observer', () => {
        const document = page('<div data-wall><i data-reveal></i></div>')
        const wall = document.querySelector('[data-wall]') as HTMLElement
        expect(startReveal(wall, { ...environment(false), observer: null }, 800)).toBe(false)
    })
})

describe('the drift of the strip', () => {
    const html = '<div data-strip><ul data-strip-track><li>a</li><li>b</li></ul><button data-strip-pause></button></div>'
    const labels = { pause: 'Pause', play: 'Play' }

    test('doubles the items, and the button pauses and plays', () => {
        const document = page(html)
        const root = document.querySelector('[data-strip]') as HTMLElement
        const track = document.querySelector('[data-strip-track]') as HTMLElement
        const button = document.querySelector('button') as HTMLButtonElement
        expect(startStrip(root, track, button, environment(false), labels)).toBe(true)
        expect(track.children.length % 2).toBe(0)
        expect(track.children.length).toBeGreaterThanOrEqual(4)
        expect(root.hasAttribute('data-ready')).toBe(true)
        expect(button.getAttribute('aria-label')).toBe('Pause')
        button.click()
        expect(button.getAttribute('aria-label')).toBe('Play')
        expect(root.hasAttribute('data-paused')).toBe(true)
        button.click()
        expect(root.hasAttribute('data-paused')).toBe(false)
    })

    test('starts paused when the reader paused it before', () => {
        const document = page(html)
        const root = document.querySelector('[data-strip]') as HTMLElement
        const env = environment(false)
        env.storage().setItem('animation', 'paused')
        startStrip(root, document.querySelector('[data-strip-track]') as HTMLElement, document.querySelector('button') as HTMLButtonElement, env, labels)
        expect(root.hasAttribute('data-paused')).toBe(true)
    })

    test('does not start with reduced motion', () => {
        const document = page(html)
        const root = document.querySelector('[data-strip]') as HTMLElement
        const track = document.querySelector('[data-strip-track]') as HTMLElement
        expect(startStrip(root, track, document.querySelector('button') as HTMLButtonElement, environment(true), labels)).toBe(false)
        expect(track.children.length).toBe(2)
        expect(root.hasAttribute('data-ready')).toBe(false)
    })
})
