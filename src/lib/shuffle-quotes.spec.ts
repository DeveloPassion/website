import { afterEach, describe, expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import { startQuotes } from './shuffle-quotes.ts'

const windows: Window[] = []
afterEach(async () => {
    for (const window of windows.splice(0)) await window.happyDOM.close()
})

function block(): HTMLElement {
    const window = new Window({ url: 'https://developassion.be/' })
    windows.push(window)
    const document = window.document as unknown as Document
    const quote = (text: string, off: boolean): string => `<figure data-quote${off ? ' data-off' : ''}>${text}</figure>`
    document.body.innerHTML = `<section data-quotes>
        <li data-slot>${quote('a1', false)}${quote('a2', true)}${quote('a3', true)}</li>
        <li data-slot>${quote('b1', false)}</li>
        <button data-shuffle hidden>other</button>
    </section>`
    return document.querySelector('section') as HTMLElement
}

const shown = (root: HTMLElement): string[] =>
    [...root.querySelectorAll('[data-quote]')].filter((q) => !q.hasAttribute('data-off')).map((q) => q.textContent ?? '')

describe('the home testimonials', () => {
    test('shows exactly one quote in each slot and the button', () => {
        const root = block()
        startQuotes(root, () => 0.99)
        const now = shown(root)
        expect(now).toHaveLength(2)
        expect(now[0]).toBe('a3')
        expect(now[1]).toBe('b1')
        expect((root.querySelector('button') as HTMLButtonElement).hidden).toBe(false)
    })

    test('a click shows another quote in a slot that has several', () => {
        const root = block()
        startQuotes(root, () => 0)
        const first = shown(root)[0]
        ;(root.querySelector('button') as HTMLButtonElement).click()
        const second = shown(root)[0]
        expect(second).not.toBe(first)
        expect(shown(root)).toHaveLength(2)
    })

    test('with no random value out of range, it never picks an index outside the slot', () => {
        for (const value of [0, 0.5, 0.999999]) {
            const root = block()
            startQuotes(root, () => value)
            expect(shown(root)).toHaveLength(2)
        }
    })
})
