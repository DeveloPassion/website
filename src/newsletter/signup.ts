// The signup of the newsletter of the footer (section 4.2 of the site map),
// with no DOM. The newsletter is the one of dsebastien.net, a Ghost site. The
// signup calls the members API of that site as the notes website does (see
// ORIGIN.md): an integrity token first (Ghost's own anti-bot means), then the
// request of a signup with that token. Ghost then sends a mail that the
// reader must confirm (double opt-in). This module is the only place that
// knows the service; the form (`form.ts`) sees a result.

/** The site whose members API takes the signups. */
export const MEMBERS_SITE = 'https://www.dsebastien.net'

/** The newsletter page of that site: where the form goes without JavaScript. */
export const NEWSLETTER_PAGE = `${MEMBERS_SITE}/newsletter/`

/** The longest wait for a whole signup: the token and the request. */
const TIME_LIMIT = 10_000

/** A plain check of an address: something, an `@`, a domain with a dot, no space. */
const ADDRESS = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/u

/** What a signup gave. */
export type SignupResult =
    /** The service sent the mail that confirms the signup. */
    | 'sent'
    /** The address gets the newsletter already. */
    | 'already'
    /** The address is not one: nothing was sent. */
    | 'invalid'
    /** The service refused the request. */
    | 'refused'
    /** The service could not be reached, or did not answer in time. */
    | 'failed'

/** True when an address passes the check of the form. */
export function isAddress(value: string): boolean {
    const address = value.trim()
    return address.length <= 254 && ADDRESS.test(address)
}

/** The message of the first error of an answer of the service, if it has one. */
async function messageOf(answer: Response): Promise<string | undefined> {
    const data: unknown = await answer.json().catch(() => undefined)
    if (typeof data !== 'object' || data === null || !('errors' in data)) {
        return undefined
    }
    const errors = data.errors
    const first: unknown = Array.isArray(errors) ? errors[0] : undefined
    if (typeof first !== 'object' || first === null || !('message' in first)) {
        return undefined
    }
    return typeof first.message === 'string' ? first.message : undefined
}

/** Signs an address up for the newsletter. It checks the address first, and never throws. */
export async function signUp(email: string, fetcher: typeof fetch = fetch): Promise<SignupResult> {
    const address = email.trim()
    if (!isAddress(address)) {
        return 'invalid'
    }
    // One time limit for both calls, so a signup never waits more than this.
    const signal = AbortSignal.timeout(TIME_LIMIT)
    try {
        const token = await fetcher(`${MEMBERS_SITE}/members/api/integrity-token/`, {
            method: 'GET',
            headers: { 'app-pragma': 'no-cache', 'x-ghost-version': '6.0' },
            signal
        })
        if (!token.ok) {
            return 'failed'
        }
        const integrityToken = await token.text()
        const answer = await fetcher(`${MEMBERS_SITE}/members/api/send-magic-link`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify({ email: address, emailType: 'subscribe', integrityToken }),
            signal
        })
        // The service answers 201 when it sent the mail.
        if (answer.status === 201) {
            return 'sent'
        }
        const message = await messageOf(answer)
        if (message !== undefined && /\balready\b/iu.test(message)) {
            return 'already'
        }
        return 'refused'
    } catch {
        return 'failed'
    }
}
