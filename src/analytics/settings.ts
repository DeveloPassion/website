// The settings of the analytics (section 4.6 of the site map): Plausible,
// through the first-party proxy of the owner. Ported from the notes website
// (see ORIGIN.md). The site id and the addresses of the proxy are never in
// the repository: the build reads them from environment variables, and
// writes them into the pages, which stay static. `ANALYTICS_ORIGIN`, the
// origin of the proxy, drives the address of the script, the address of the
// events and the content security policy (`src/integrations/security-headers.ts`
// reads the same variable). A build without it (a local build, the tests, CI)
// has no analytics at all, so nothing reaches a real site by mistake. A build
// with only a part of the settings stops: a deploy that forgot one must not
// lose its numbers in silence.
//
// The script is the `manual` variant: it sends no page view by itself, so the
// page sends its own (`src/analytics/track.ts`). That is what lets the not
// found page send `/404` as its address.

import { analyticsOrigin } from '../integrations/security-headers.ts'

/** The analytics settings of a build. */
export interface AnalyticsSettings {
    /** The site id in Plausible: the domain of the site. */
    readonly domain: string
    /** The address of the script on the proxy: a `script.manual.js`. */
    readonly script: string
    /** The address of the events on the proxy. */
    readonly event: string
}

/** The environment variables of the settings. */
export const ANALYTICS_VARIABLES = {
    /** The origin of the proxy (an https origin with no path): the switch of the analytics. */
    origin: 'ANALYTICS_ORIGIN',
    /** The site id in Plausible. Required with the origin. */
    domain: 'ANALYTICS_DOMAIN',
    /** The path of the script on the proxy. Optional. */
    scriptPath: 'ANALYTICS_SCRIPT_PATH',
    /** The path of the events on the proxy. Optional. */
    eventPath: 'ANALYTICS_EVENT_PATH'
} as const

/** The paths of a proxy that follows the guide of Plausible, when the path variables are not set. */
export const DEFAULT_PATHS = { script: '/js/script.manual.js', event: '/api/event' } as const

const HOST_NAME = /^(?=.{1,253}$)(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z]{2,63}$/u

/** The script that sends no page view by itself. */
const MANUAL_SCRIPT = /\/script\.manual\.js$/u

/** A plain absolute path: no host, query or fragment. */
const PLAIN_PATH = /^\/(?!\/)[\w\-./]*$/u

/**
 * The analytics settings of a build, from its environment, or `undefined`
 * when `ANALYTICS_ORIGIN` and `ANALYTICS_DOMAIN` are both unset (an empty
 * value counts as not set). It throws when a part is missing or wrong, with
 * the name of the variable.
 */
export function analyticsOfEnvironment(
    environment: Readonly<Record<string, string | undefined>>
): AnalyticsSettings | undefined {
    const read = (name: string): string => (environment[name] ?? '').trim()
    const domain = read(ANALYTICS_VARIABLES.domain)
    const scriptPath = read(ANALYTICS_VARIABLES.scriptPath)
    const eventPath = read(ANALYTICS_VARIABLES.eventPath)
    const origin = analyticsOrigin(environment[ANALYTICS_VARIABLES.origin])
    if (origin === '') {
        const set = [ANALYTICS_VARIABLES.domain, ANALYTICS_VARIABLES.scriptPath, ANALYTICS_VARIABLES.eventPath].filter(
            (name) => read(name) !== ''
        )
        if (set.length === 0) {
            return undefined
        }
        throw new Error(`${set.join(', ')} set without ${ANALYTICS_VARIABLES.origin}: set it too, or none of them.`)
    }
    if (domain === '') {
        throw new Error(`${ANALYTICS_VARIABLES.origin} is set without ${ANALYTICS_VARIABLES.domain}: set both, or none.`)
    }
    if (!HOST_NAME.test(domain)) {
        throw new Error(`${ANALYTICS_VARIABLES.domain} must be a domain name, such as example.com.`)
    }
    const script = scriptPath === '' ? DEFAULT_PATHS.script : scriptPath
    if (!PLAIN_PATH.test(script) || !MANUAL_SCRIPT.test(script)) {
        throw new Error(`${ANALYTICS_VARIABLES.scriptPath} must be a path that ends with /script.manual.js.`)
    }
    const event = eventPath === '' ? DEFAULT_PATHS.event : eventPath
    if (!PLAIN_PATH.test(event)) {
        throw new Error(`${ANALYTICS_VARIABLES.eventPath} must be a path, such as /api/event.`)
    }
    return { domain, script: `${origin}${script}`, event: `${origin}${event}` }
}

/** The attributes of the script element of the analytics: a file of the proxy, deferred, never inline. */
export function analyticsTag(settings: AnalyticsSettings): Readonly<Record<string, string | boolean>> {
    return {
        src: settings.script,
        defer: true,
        'data-domain': settings.domain,
        'data-api': settings.event
    }
}
