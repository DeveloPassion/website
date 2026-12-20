// The newsletter form of the footer (section 4.2 of the site map): the view
// over the signup of `signup.ts`. The messages come from data attributes that
// the footer fills from the dictionary, so this script holds no text.
//
// Without JavaScript the form is a plain link in disguise: its `action` is the
// newsletter page of dsebastien.net, and the field has no `name`, so the
// address never goes into an address bar. With JavaScript the script takes the
// submit over:
// 1. It checks the address itself (the browser bubble speaks the language of
//    the browser, not the one of the page).
// 2. It shows "sending", then the success or the error, in a live region that
//    sits in the cell of the hint, so the form never changes its height.
// 3. One signup at a time. After an error the focus goes back to the field.
// 4. Each submit sends `newsletter_submit` with its result.

import { pageOf, track } from '../analytics/track.ts'
import { isAddress, signUp, type SignupResult } from './signup.ts'

/** The messages of the form, by key: each one is the attribute `data-message-<key>` of the form. */
export const MESSAGE_KEYS = ['sending', 'sent', 'already', 'invalid', 'error'] as const

export type MessageKey = (typeof MESSAGE_KEYS)[number]

/**
 * The longest message of a dictionary. The footer puts it in the attribute
 * `data-longest` of the cell of the hint and of the live region, and the
 * style sheet shows it, hidden, in the `::before` of that cell: the cell is
 * never lower than a message, so the form keeps its height when a message
 * takes the place of a shorter hint.
 */
export function longestMessage(labels: Readonly<Record<MessageKey, string>>): string {
    return MESSAGE_KEYS.map((key) => labels[key]).reduce((longest, message) => (message.length > longest.length ? message : longest))
}

/** The state of the form, in its `data-state`: the hint shows when it has none. */
export type FormState = 'sending' | 'success' | 'error'

/** The message of a result: `refused` and `failed` share the error message. */
export function messageKeyOf(result: SignupResult): Exclude<MessageKey, 'sending'> {
    return result === 'refused' || result === 'failed' ? 'error' : result
}

/** The state that a result shows. */
export function stateOf(result: SignupResult): FormState {
    return result === 'sent' || result === 'already' ? 'success' : 'error'
}

/** The attribute of a message on the form. */
export function messageAttribute(key: MessageKey): string {
    return `data-message-${key}`
}

export interface FormOptions {
    readonly window: Window
    readonly fetcher?: typeof fetch
    /** The wait between the clearing of the live region and its new text, so that a screen reader reads a repeated message again. */
    readonly announceDelay?: number
}

/** The parts of a newsletter form, or `undefined` when one is missing. */
function partsOf(form: HTMLFormElement): { email: HTMLInputElement; submit: HTMLButtonElement; status: HTMLElement } | undefined {
    const email = form.querySelector<HTMLInputElement>('input[type="email"]')
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')
    const status = form.querySelector<HTMLElement>('[data-newsletter-status]')
    return email === null || submit === null || status === null ? undefined : { email, submit, status }
}

/** Starts a newsletter form. False when the form lacks a part: it then keeps its plain behaviour. */
export function startNewsletterForm(form: HTMLFormElement, options: FormOptions): boolean {
    const parts = partsOf(form)
    if (parts === undefined) {
        return false
    }
    const { email, submit, status } = parts
    const { window } = options
    const delay = options.announceDelay ?? 50
    let busy = false
    let timer: number | undefined

    const message = (key: MessageKey): string => form.getAttribute(messageAttribute(key)) ?? ''
    const show = (state: FormState, key: MessageKey): void => {
        form.dataset['state'] = state
        // Cleared first, then written: a screen reader reads a message again even when it is the same.
        status.textContent = ''
        window.clearTimeout(timer)
        timer = window.setTimeout(() => {
            status.textContent = message(key)
        }, delay)
    }
    const setInvalid = (invalid: boolean): void => {
        if (invalid) {
            email.setAttribute('aria-invalid', 'true')
        } else {
            email.removeAttribute('aria-invalid')
        }
    }
    const report = (result: SignupResult): void => {
        track('newsletter_submit', { page: pageOf(form), result }, window)
    }

    form.noValidate = true
    email.addEventListener('input', () => {
        setInvalid(false)
    })
    form.addEventListener('submit', (event) => {
        event.preventDefault()
        if (busy) return
        if (!isAddress(email.value)) {
            setInvalid(true)
            show('error', 'invalid')
            email.focus()
            report('invalid')
            return
        }
        setInvalid(false)
        busy = true
        submit.setAttribute('aria-disabled', 'true')
        show('sending', 'sending')
        void signUp(email.value, options.fetcher).then((result) => {
            busy = false
            submit.removeAttribute('aria-disabled')
            show(stateOf(result), messageKeyOf(result))
            setInvalid(result === 'invalid')
            if (stateOf(result) === 'error') {
                email.focus()
            }
            report(result)
        })
    })
    return true
}

/** Starts every newsletter form of a page. */
export function startNewsletterForms(document: Document, window: Window): void {
    for (const form of document.querySelectorAll<HTMLFormElement>('form[data-newsletter]')) {
        startNewsletterForm(form, { window })
    }
}
