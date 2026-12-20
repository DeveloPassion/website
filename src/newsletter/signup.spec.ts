// The signup of the newsletter: the check of the address and the requests to
// the members API of dsebastien.net. The network is a fake: no test sends a
// real signup.

import { describe, expect, test } from 'bun:test'
import { isAddress, NEWSLETTER_PAGE, signUp } from './signup.ts'

interface Call {
    url: string
    method: string
    headers: Record<string, string>
    body?: unknown
}

/** A fake network that answers each call with the next answer, and records the calls. */
function network(...answers: (Response | Error)[]): { fetch: typeof fetch; calls: Call[]; signals: (AbortSignal | null | undefined)[] } {
    const calls: Call[] = []
    const signals: (AbortSignal | null | undefined)[] = []
    const fake = (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
        signals.push(init?.signal)
        const body = typeof init?.body === 'string' ? (JSON.parse(init.body) as unknown) : undefined
        calls.push({
            url: input instanceof Request ? input.url : input.toString(),
            method: init?.method ?? 'GET',
            headers: Object.fromEntries(new Headers(init?.headers).entries()),
            ...(body === undefined ? {} : { body })
        })
        const answer = answers.shift()
        if (answer === undefined) return Promise.reject(new Error('no more answers'))
        return answer instanceof Error ? Promise.reject(answer) : Promise.resolve(answer)
    }
    return { fetch: fake as typeof fetch, calls, signals }
}

/** A fresh answer with an integrity token: a body is read one time. */
const token = (): Response => new Response('a-token', { status: 200 })

describe('the check of an address', () => {
    test.each(['reader@example.com', ' reader@example.com ', 'a.b+c@sub.example.be'])('%s passes', (value) => {
        expect(isAddress(value)).toBe(true)
    })

    test.each(['', 'reader', 'reader@', '@example.com', 'reader@example', 'a b@example.com', 'a@b@example.com', `${'a'.repeat(250)}@example.com`])(
        '"%s" fails',
        (value) => {
            expect(isAddress(value)).toBe(false)
        }
    )
})

describe('the signup of the newsletter', () => {
    test('the page without JavaScript is the newsletter page of dsebastien.net', () => {
        expect(NEWSLETTER_PAGE).toBe('https://www.dsebastien.net/newsletter/')
    })

    test('asks for an integrity token, then sends the signup with it', async () => {
        const fake = network(token(), new Response('{}', { status: 201 }))
        expect(await signUp(' reader@example.com ', fake.fetch)).toBe('sent')
        expect(fake.calls).toEqual([
            {
                url: 'https://www.dsebastien.net/members/api/integrity-token/',
                method: 'GET',
                headers: { 'app-pragma': 'no-cache', 'x-ghost-version': '6.0' }
            },
            {
                url: 'https://www.dsebastien.net/members/api/send-magic-link',
                method: 'POST',
                headers: { 'content-type': 'application/json; charset=utf-8' },
                body: { email: 'reader@example.com', emailType: 'subscribe', integrityToken: 'a-token' }
            }
        ])
    })

    test('gives both calls one time limit', async () => {
        const fake = network(token(), new Response('{}', { status: 201 }))
        await signUp('reader@example.com', fake.fetch)
        const [first, second] = fake.signals
        expect(first).toBeInstanceOf(AbortSignal)
        expect(second).toBe(first)
    })

    test('sends nothing for an address that fails the check', async () => {
        const fake = network()
        expect(await signUp('reader@example', fake.fetch)).toBe('invalid')
        expect(fake.calls).toEqual([])
    })

    test('a member already', async () => {
        const fake = network(token(), Response.json({ errors: [{ message: 'Member already exists' }] }, { status: 400 }))
        expect(await signUp('reader@example.com', fake.fetch)).toBe('already')
    })

    test('a refusal, with or without a message', async () => {
        expect(await signUp('reader@example.com', network(token(), Response.json({ errors: [{ message: 'Too many attempts' }] }, { status: 429 })).fetch)).toBe('refused')
        expect(await signUp('reader@example.com', network(token(), new Response('oops', { status: 500 })).fetch)).toBe('refused')
    })

    test('no token or no network: failed', async () => {
        expect(await signUp('reader@example.com', network(new Response('', { status: 503 })).fetch)).toBe('failed')
        expect(await signUp('reader@example.com', network(new Error('offline')).fetch)).toBe('failed')
        expect(await signUp('reader@example.com', network(token(), new Error('offline')).fetch)).toBe('failed')
    })
})
