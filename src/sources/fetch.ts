// Fetches the sources once, with a time limit and one retry for each, and
// returns the snapshot. When a source does not answer or its shape is wrong,
// it throws one `SourceError` that names every source that failed: the build
// stops, and the last good version of the site stays live. The network is
// given as a parameter, so that the tests never call it.

import {
    FETCH_TIMEOUT_MS,
    GITHUB_USER,
    GITHUB_USER_URL,
    NOTES_LLMS_URL,
    PLUGIN_LIST_URL,
    RETRY_DELAY_MS,
    STORE_FEED_URL,
    TESTIMONIALS_URL,
    USER_AGENT
} from './config.ts'
import { parseGitHubUser, parseNotesLlms, parsePluginList, parseStoreFeed, parseTestimonials, SourceError, type Snapshot } from './parse.ts'

export type Fetch = (input: string, init: RequestInit) => Promise<Response>

export interface FetchOptions {
    /** The network. Default: the global `fetch`. */
    readonly fetch?: Fetch
    readonly timeoutMs?: number
    readonly retryDelayMs?: number
    /** The day of the build. Default: today (UTC). */
    readonly now?: Date
    /**
     * A GitHub token for the one API request, when there is one (the token
     * that GitHub Actions gives each job). Without it the request is
     * anonymous, with the low rate limit of GitHub.
     */
    readonly githubToken?: string
}

/** A source that answered with a status that is not a success: worth one retry. */
class AnswerError extends Error {}

interface Source<T> {
    readonly label: string
    readonly url: string
    readonly headers: Readonly<Record<string, string>>
    readonly read: (response: Response) => Promise<unknown>
    readonly parse: (body: unknown) => T
}

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

/** Why a response is not a success, in words: the status, and the rate limit of GitHub when it is the cause. */
function statusReason(response: Response): string {
    const reason = `status ${String(response.status)}`
    const reset = response.headers.get('x-ratelimit-reset')
    if (response.headers.get('x-ratelimit-remaining') === '0' && reset !== null) {
        return `${reason}, rate limit reached until ${new Date(Number(reset) * 1000).toISOString()}`
    }
    return reason
}

function failure(problem: unknown): string {
    if (problem instanceof Error && (problem.name === 'TimeoutError' || problem.name === 'AbortError')) {
        return 'no answer in time'
    }
    return problem instanceof Error ? problem.message : String(problem)
}

async function fetchSource<T>(source: Source<T>, options: FetchOptions): Promise<T> {
    const run = options.fetch ?? ((input: string, init: RequestInit) => fetch(input, init))
    const timeout = options.timeoutMs ?? FETCH_TIMEOUT_MS
    const attempts = 2
    let last = ''
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
        let body: unknown
        try {
            const response = await run(source.url, {
                headers: { 'user-agent': USER_AGENT, ...source.headers },
                signal: AbortSignal.timeout(timeout),
                redirect: 'follow'
            })
            if (!response.ok) throw new AnswerError(statusReason(response))
            body = await source.read(response)
        } catch (problem) {
            last = failure(problem)
            if (attempt < attempts) await wait(options.retryDelayMs ?? RETRY_DELAY_MS)
            continue
        }
        // A wrong shape gets no retry: the same answer would come back.
        return source.parse(body)
    }
    throw new SourceError(
        `${source.label} did not answer (${last}; ${String(attempts)} tries, ${String(timeout / 1000)} s each): ${source.url}`
    )
}

const json = async (response: Response): Promise<unknown> => {
    try {
        return (await response.json()) as unknown
    } catch {
        throw new Error('the answer is not JSON')
    }
}

/** Fetches every source once, in parallel, and returns the snapshot of the day. */
export async function fetchSources(options: FetchOptions = {}): Promise<Snapshot> {
    const token = options.githubToken
    const results = await Promise.allSettled([
        fetchSource(
            { label: 'The store feed', url: STORE_FEED_URL, headers: { accept: 'application/json' }, read: json, parse: parseStoreFeed },
            options
        ),
        fetchSource(
            {
                label: 'The Obsidian community plugin list',
                url: PLUGIN_LIST_URL,
                headers: { accept: 'application/json' },
                read: json,
                parse: (body) => parsePluginList(body)
            },
            options
        ),
        fetchSource(
            {
                label: 'The GitHub API',
                url: GITHUB_USER_URL,
                headers: {
                    accept: 'application/vnd.github+json',
                    'x-github-api-version': '2022-11-28',
                    ...(token === undefined || token === '' ? {} : { authorization: `Bearer ${token}` })
                },
                read: json,
                parse: (body) => parseGitHubUser(body, GITHUB_USER)
            },
            options
        ),
        fetchSource(
            {
                label: 'The llms.txt of the notes website',
                url: NOTES_LLMS_URL,
                headers: { accept: 'text/plain' },
                read: (response) => response.text(),
                parse: (body) => parseNotesLlms(String(body))
            },
            options
        ),
        fetchSource(
            { label: 'The testimonials feed', url: TESTIMONIALS_URL, headers: { accept: 'application/json' }, read: json, parse: parseTestimonials },
            options
        )
    ])
    const problems = results.flatMap((result) =>
        result.status === 'rejected' ? [result.reason instanceof Error ? result.reason.message : String(result.reason)] : []
    )
    const [store, plugins, github, notes, testimonials] = results
    if (
        problems.length > 0 ||
        store.status !== 'fulfilled' ||
        plugins.status !== 'fulfilled' ||
        github.status !== 'fulfilled' ||
        notes.status !== 'fulfilled' ||
        testimonials.status !== 'fulfilled'
    ) {
        throw new SourceError(problems.join('\n'))
    }
    return {
        fetchedAt: (options.now ?? new Date()).toISOString().slice(0, 10),
        store: store.value,
        plugins: plugins.value,
        githubPublicRepos: github.value,
        publicNotes: notes.value,
        testimonials: testimonials.value
    }
}
