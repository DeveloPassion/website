// The newsletter form of the footer, in a DOM (happy-dom), in both languages:
// the check of the address, the states, the messages of the dictionary in
// the live region, the focus, one signup at a time, and the event of each
// submit. The network is a fake: no test sends a real signup.

import { afterEach, describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { Window } from 'happy-dom'
import { LANGS, type Lang } from '../i18n/lang.ts'
import { UI } from '../i18n/ui.ts'
import { longestMessage, MESSAGE_KEYS, messageAttribute, messageKeyOf, startNewsletterForm, stateOf } from './form.ts'
import type { SignupResult } from './signup.ts'

const windows: Window[] = []

afterEach(async () => {
    for (const window of windows.splice(0)) await window.happyDOM.close()
})

const TAG = '<script data-domain="example.com" data-api="https://stats.example.net/api/event"></script>'

interface Form {
    readonly document: Document
    readonly form: HTMLFormElement
    readonly email: HTMLInputElement
    readonly submit: HTMLButtonElement
    readonly status: HTMLElement
    readonly events: unknown[][]
    readonly requests: string[]
    /** Lets the fake network answer and the live region write its text. */
    settle(): Promise<void>
}

/** The form of the footer in a language, with a network that gives `answers` and a fake `window.plausible`. */
function footerForm(lang: Lang, answers: (() => Promise<Response>)[] = []): Form {
    const window = new Window({ url: `https://www.developassion.be${lang === 'fr' ? '/fr/' : '/'}` })
    windows.push(window)
    const document = window.document as unknown as Document
    const labels = UI[lang].footer.newsletter
    const messages = MESSAGE_KEYS.map((key) => `${messageAttribute(key)}="${labels[key]}"`).join(' ')
    document.documentElement.lang = lang
    document.head.innerHTML = TAG
    document.body.setAttribute('data-event-page', 'home')
    document.body.innerHTML = `
        <form class="newsletter" action="https://www.dsebastien.net/newsletter/" method="get" data-newsletter ${messages}>
            <label for="newsletter-email">${labels.label}</label>
            <input id="newsletter-email" type="email" required aria-describedby="newsletter-hint newsletter-status">
            <button type="submit">${labels.button}</button>
            <div class="newsletter-note">
                <p class="hint" id="newsletter-hint">hint</p>
                <p id="newsletter-status" role="status" data-newsletter-status></p>
            </div>
        </form>`
    const events: unknown[][] = []
    ;(window as unknown as { plausible: unknown }).plausible = (...args: unknown[]) => {
        events.push(args)
    }
    const requests: string[] = []
    const fetcher = ((input: string | URL | Request) => {
        requests.push(String(input))
        const next = answers.shift()
        return next === undefined ? Promise.reject(new Error('no more answers')) : next()
    }) as typeof fetch
    const form = document.querySelector<HTMLFormElement>('form')!
    expect(startNewsletterForm(form, { window: window as unknown as globalThis.Window, fetcher, announceDelay: 1 })).toBe(true)
    return {
        document,
        form,
        email: form.querySelector('input')!,
        submit: form.querySelector('button')!,
        status: form.querySelector('[data-newsletter-status]')!,
        events,
        requests,
        settle: () => new Promise((resolve) => setTimeout(resolve, 20))
    }
}

function submit(form: Form, value: string): void {
    form.email.value = value
    const view = form.document.defaultView as unknown as { SubmitEvent: typeof SubmitEvent }
    form.form.dispatchEvent(new view.SubmitEvent('submit', { bubbles: true, cancelable: true }))
}

const ok = (): Promise<Response> => Promise.resolve(new Response('a-token', { status: 200 }))
const sent = (): Promise<Response> => Promise.resolve(new Response('{}', { status: 201 }))
const already = (): Promise<Response> => Promise.resolve(Response.json({ errors: [{ message: 'Member already exists' }] }, { status: 400 }))
const down = (): Promise<Response> => Promise.reject(new Error('offline'))

describe('the results and their states', () => {
    test.each([
        ['sent', 'success', 'sent'],
        ['already', 'success', 'already'],
        ['invalid', 'error', 'invalid'],
        ['refused', 'error', 'error'],
        ['failed', 'error', 'error']
    ] as const)('%s shows %s with the message %s', (result: SignupResult, state, key) => {
        expect(stateOf(result)).toBe(state)
        expect(messageKeyOf(result)).toBe(key)
    })

    test('every message exists in both languages, and the longest one sizes the cell of the hint, from the style sheet', () => {
        for (const lang of LANGS) {
            const labels = UI[lang].footer.newsletter
            const longest = longestMessage(labels)
            for (const key of MESSAGE_KEYS) {
                expect(labels[key].length).toBeGreaterThan(0)
                expect(labels[key].length).toBeLessThanOrEqual(longest.length)
            }
            expect(MESSAGE_KEYS.map((key) => labels[key])).toContain(longest)
        }
        // The footer puts the longest message of its language in `data-longest` of the cell.
        const footer = readFileSync(new URL('../components/Footer.astro', import.meta.url), 'utf8')
        expect(footer).toContain('<div class="newsletter-note" data-longest={longestMessage(ui.footer.newsletter)}>')
        // The `::before` of the cell shows it, hidden, in the cell of the hint and the message, with the
        // size and the margin of a message and the weight of an error message.
        const css = readFileSync(new URL('../styles/newsletter.css', import.meta.url), 'utf8')
        const rule = (selector: string): Record<string, string> => {
            const declarations: Record<string, string> = {}
            for (const [, selectors = '', body = ''] of css.matchAll(/([^{}]+)\{([^}]*)\}/gu)) {
                if (!selectors.split(',').some((entry) => entry.trim() === selector)) continue
                for (const [, name = '', value = ''] of body.matchAll(/([\w-]+)\s*:\s*([^;]+);/gu)) declarations[name] = value.trim()
            }
            return declarations
        }
        const before = rule('.newsletter-note::before')
        const status = rule('.newsletter-status')
        expect(before).toMatchObject({ content: 'attr(data-longest)', visibility: 'hidden', 'grid-area': '1 / 1' })
        expect(before['font-size']).toBe(status['font-size'])
        expect(before['margin-top']).toBe(status['margin-top'])
        expect(before['font-weight']).toBe(rule(".newsletter[data-state='error'] .newsletter-status")['font-weight'])
        expect(rule('.newsletter-note > *')['grid-area']).toBe('1 / 1')
    })
})

describe.each([...LANGS])('the newsletter form (%s)', (lang: Lang) => {
    const labels = UI[lang].footer.newsletter

    test('takes the check over from the browser', () => {
        expect(footerForm(lang).form.noValidate).toBe(true)
    })

    test('a wrong address: the message, the field marked and focused, no request, one event', async () => {
        const f = footerForm(lang)
        submit(f, 'reader@example')
        await f.settle()
        expect(f.form.dataset['state']).toBe('error')
        expect(f.status.textContent).toBe(labels.invalid)
        expect(f.email.getAttribute('aria-invalid')).toBe('true')
        expect(f.document.activeElement).toBe(f.email)
        expect(f.requests).toEqual([])
        expect(f.events).toEqual([['newsletter_submit', { props: { page: 'home', result: 'invalid' } }]])
        // Typing again clears the mark.
        f.email.dispatchEvent(new (f.document.defaultView as unknown as { Event: typeof Event }).Event('input'))
        expect(f.email.hasAttribute('aria-invalid')).toBe(false)
    })

    test('sending, then the success, and one event with the result', async () => {
        let answer: (response: Response) => void = () => undefined
        const f = footerForm(lang, [ok, () => new Promise((resolve) => (answer = resolve))])
        submit(f, 'reader@example.com')
        await f.settle()
        expect(f.form.dataset['state']).toBe('sending')
        expect(f.status.textContent).toBe(labels.sending)
        expect(f.submit.getAttribute('aria-disabled')).toBe('true')
        // A second submit while one runs sends nothing.
        submit(f, 'reader@example.com')
        answer(new Response('{}', { status: 201 }))
        await f.settle()
        expect(f.form.dataset['state']).toBe('success')
        expect(f.status.textContent).toBe(labels.sent)
        expect(f.submit.hasAttribute('aria-disabled')).toBe(false)
        expect(f.requests).toEqual([
            'https://www.dsebastien.net/members/api/integrity-token/',
            'https://www.dsebastien.net/members/api/send-magic-link'
        ])
        expect(f.events).toEqual([['newsletter_submit', { props: { page: 'home', result: 'sent' } }]])
    })

    test('a member already: a success with its own message', async () => {
        const f = footerForm(lang, [ok, already])
        submit(f, 'reader@example.com')
        await f.settle()
        expect(f.form.dataset['state']).toBe('success')
        expect(f.status.textContent).toBe(labels.already)
    })

    test('no network: the error, the focus back in the field, and a retry that works', async () => {
        const f = footerForm(lang, [down, ok, sent])
        submit(f, 'reader@example.com')
        await f.settle()
        expect(f.form.dataset['state']).toBe('error')
        expect(f.status.textContent).toBe(labels.error)
        expect(f.email.hasAttribute('aria-invalid')).toBe(false)
        expect(f.document.activeElement).toBe(f.email)
        submit(f, 'reader@example.com')
        await f.settle()
        expect(f.status.textContent).toBe(labels.sent)
        expect(f.events.map((event) => (event[1] as { props: { result: string } }).props.result)).toEqual(['failed', 'sent'])
    })
})

test('a form without its live region keeps its plain behaviour', async () => {
    const window = new Window({ url: 'https://www.developassion.be/' })
    windows.push(window)
    const document = window.document as unknown as Document
    document.body.innerHTML = '<form data-newsletter><input type="email"><button type="submit">s</button></form>'
    const form = document.querySelector<HTMLFormElement>('form')!
    expect(startNewsletterForm(form, { window: window as unknown as globalThis.Window })).toBe(false)
    expect(form.noValidate).toBe(false)
})
