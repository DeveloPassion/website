// The page views and the events of the analytics, in a DOM (happy-dom): the
// attributes of a link to an event name and its properties, the detection of
// a link out, the not found page, the palette, and a page with no analytics.
// `window.plausible` is a fake that records the calls: nothing leaves the test.

import { afterEach, describe, expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import { startPaletteLoader } from '../palette/loader.ts'
import { eventOf, startAnalytics, track } from './track.ts'

const windows: Window[] = []

afterEach(async () => {
    for (const window of windows.splice(0)) await window.happyDOM.close()
})

const TAG = '<script data-domain="example.com" data-api="https://stats.example.net/api/event"></script>'

interface Page {
    readonly document: Document
    readonly window: Window & { plausible?: unknown }
    readonly calls: unknown[][]
}

/** A page of the site, with the analytics tag unless `tag` is false, and a fake `window.plausible`. */
function page(body: string, { url = 'https://www.developassion.be/contact/', bodyPage = 'contact', tag = true } = {}): Page {
    const window = new Window({ url }) as unknown as Window & { plausible?: unknown }
    windows.push(window as unknown as Window)
    const document = window.document as unknown as Document
    document.head.innerHTML = tag ? TAG : ''
    document.body.setAttribute('data-event-page', bodyPage)
    document.body.innerHTML = body
    const calls: unknown[][] = []
    window.plausible = (...args: unknown[]) => {
        calls.push(args)
    }
    return { document, window, calls }
}

function click(page: Page, selector: string, init: MouseEventInit = {}, type = 'click'): void {
    const element = page.document.querySelector(selector)!
    const view = page.window as unknown as { MouseEvent: typeof MouseEvent }
    element.dispatchEvent(new view.MouseEvent(type, { bubbles: true, cancelable: true, ...init }))
}

const HERE = new URL('https://www.developassion.be/fr/contact/')

/** A detached element from some markup, for `eventOf`. */
function element(markup: string, selector: string): Element {
    const window = new Window({ url: HERE.href })
    windows.push(window)
    const document = window.document as unknown as Document
    document.body.setAttribute('data-event-page', 'contact')
    document.body.innerHTML = markup
    return document.querySelector(selector)!
}

describe('the event of a click', () => {
    test('a link with data-event: its name and its page', () => {
        const link = element('<a href="mailto:a@b.be" data-event="contact_email" data-event-page="home">a</a>', 'a')
        expect(eventOf(link, HERE)).toEqual({ name: 'contact_email', props: { page: 'home' } })
    })

    test('a click inside the link counts for the link', () => {
        const inner = element('<a href="https://calendly.com/x" data-event="booking" data-event-page="services"><span>b</span></a>', 'span')
        expect(eventOf(inner, HERE)).toEqual({ name: 'booking', props: { page: 'services' } })
    })

    test('a file of the media kit: its file name, and the page of the body', () => {
        const link = element('<a href="/media-kit/logo.svg" download data-event="media_kit_download" data-event-file="logo.svg">l</a>', 'a')
        expect(eventOf(link, HERE)).toEqual({ name: 'media_kit_download', props: { page: 'contact', file: 'logo.svg' } })
    })

    test('a link with data-event never counts as a link out too', () => {
        const link = element('<a href="https://calendly.com/x" data-event="booking">b</a>', 'a')
        expect(eventOf(link, HERE)?.name).toBe('booking')
    })

    test('an unknown data-event sends nothing', () => {
        expect(eventOf(element('<a href="/x/" data-event="other">x</a>', 'a'), HERE)).toBeUndefined()
    })

    test('a link to another site: link_out with the host of the target and the page', () => {
        const link = element('<a href="https://store.dsebastien.net/product/x?ref=1">s</a>', 'a')
        expect(eventOf(link, HERE)).toEqual({ name: 'link_out', props: { host: 'store.dsebastien.net', page: 'contact' } })
    })

    test.each([
        ['a page of the site', '/fr/a-propos/'],
        ['an anchor', '#bios'],
        ['the site with www', 'https://www.developassion.be/services/'],
        ['the site without www', 'https://developassion.be/services/'],
        ['an address without data-event', 'mailto:someone@example.com'],
        ['a phone number', 'tel:+3200000000']
    ])('%s is not a link out', (_, href) => {
        expect(eventOf(element(`<a href="${href}">x</a>`, 'a'), HERE)).toBeUndefined()
    })

    test('an element that is not a link sends nothing', () => {
        expect(eventOf(element('<p>text</p>', 'p'), HERE)).toBeUndefined()
    })
})

describe('the analytics of a page', () => {
    test('a page view of a normal page, with its own address', () => {
        const p = page('')
        expect(startAnalytics(p.document, p.window as unknown as globalThis.Window)).toBe(true)
        expect(p.calls).toEqual([['pageview']])
    })

    test('the not found page sends /404 with the missing path, in both languages', () => {
        for (const path of ['/missing/', '/fr/manquant/']) {
            const p = page('', { url: `https://www.developassion.be${path}`, bodyPage: 'not-found' })
            startAnalytics(p.document, p.window as unknown as globalThis.Window)
            expect(p.calls).toEqual([['pageview', { u: 'https://www.developassion.be/404', props: { path } }]])
        }
    })

    test('clicks send their events; a right click does not, a middle click does', () => {
        const p = page(`
            <a id="mail" href="mailto:a@b.be" data-event="contact_email" data-event-page="contact">a</a>
            <a id="out" href="https://github.com/dsebastien">g</a>
            <a id="in" href="/services/">s</a>`)
        startAnalytics(p.document, p.window as unknown as globalThis.Window)
        p.calls.length = 0
        // The links are not followed in the test.
        p.document.addEventListener('click', (event) => {
            event.preventDefault()
        })
        click(p, '#mail')
        click(p, '#out')
        click(p, '#in')
        click(p, '#out', { button: 2 }, 'auxclick')
        click(p, '#out', { button: 1 }, 'auxclick')
        expect(p.calls).toEqual([
            ['contact_email', { props: { page: 'contact' } }],
            ['link_out', { props: { host: 'github.com', page: 'contact' } }],
            ['link_out', { props: { host: 'github.com', page: 'contact' } }]
        ])
    })

    test('a handler that stops the click does not hide it from the count', () => {
        const p = page('<div id="box"><a id="out" href="https://github.com/">g</a></div>')
        startAnalytics(p.document, p.window as unknown as globalThis.Window)
        p.document.querySelector('#box')!.addEventListener('click', (event) => {
            event.stopPropagation()
            event.preventDefault()
        })
        click(p, '#out')
        expect(p.calls.at(-1)).toEqual(['link_out', { props: { host: 'github.com', page: 'contact' } }])
    })

    test('an opening of the palette, by its button and by a key', async () => {
        const p = page('<button type="button" data-palette-open aria-label="Search">s</button>')
        startAnalytics(p.document, p.window as unknown as globalThis.Window)
        startPaletteLoader(p.document, () => new Promise(() => undefined))
        p.calls.length = 0
        click(p, '[data-palette-open]')
        const view = p.window as unknown as { KeyboardEvent: typeof KeyboardEvent }
        p.document.body.dispatchEvent(new view.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }))
        await Promise.resolve()
        expect(p.calls).toEqual([
            ['palette_open', { props: { page: 'contact', via: 'button' } }],
            ['palette_open', { props: { page: 'contact', via: 'key' } }]
        ])
    })

    test('without the analytics tag: no page view, no event, no queue', () => {
        const p = page('<a id="out" href="https://github.com/">g</a>', { tag: false })
        delete p.window.plausible
        expect(startAnalytics(p.document, p.window as unknown as globalThis.Window)).toBe(false)
        click(p, '#out')
        track('booking', { page: 'contact' }, p.window as unknown as globalThis.Window)
        expect(p.window.plausible).toBeUndefined()
    })

    test('before the script of the proxy loads, the events wait in a queue', () => {
        const p = page('')
        delete p.window.plausible
        startAnalytics(p.document, p.window as unknown as globalThis.Window)
        track('booking', { page: 'home' }, p.window as unknown as globalThis.Window)
        const queue = (p.window.plausible as { q?: unknown[][] } | undefined)?.q
        expect(queue).toEqual([['pageview'], ['booking', { props: { page: 'home' } }]])
    })

    test('a call that throws never breaks the page', () => {
        const p = page('')
        p.window.plausible = () => {
            throw new Error('down')
        }
        expect(() => {
            startAnalytics(p.document, p.window as unknown as globalThis.Window)
            track('booking', { page: 'home' }, p.window as unknown as globalThis.Window)
        }).not.toThrow()
    })
})
