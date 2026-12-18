// The settings of the analytics (section 4.6 of the site map): Plausible,
// through the first-party proxy of the owner. Ported from the notes website
// (see ORIGIN.md). The site id and the addresses of the proxy are never in
// the repository: the build reads them from three environment variables, and
// writes them into the pages, which stay static. A build with none of them
// (a local build, the tests, CI) has no analytics at all, so nothing reaches
// a real site by mistake. A build with only some of them stops: a deploy that
// forgot one must not lose its numbers in silence.
//
// The script is the `manual` variant: it sends no page view by itself, so the
// page sends its own (`src/analytics/track.ts`). That is what lets the not
// found page send `/404` as its address.

/** The analytics settings of a build. */
export interface AnalyticsSettings {
    /** The site id in Plausible: the domain of the site. */
    readonly domain: string
    /** The address of the script on the proxy: its `script.manual.js`. */
    readonly script: string
    /** The address of the events on the proxy, on the host of the script. */
    readonly event: string
}

/** The environment variables of the settings, by field. */
export const ANALYTICS_VARIABLES = {
    domain: 'SITE_ANALYTICS_DOMAIN',
    script: 'SITE_ANALYTICS_SCRIPT',
    event: 'SITE_ANALYTICS_EVENT'
} as const satisfies Readonly<Record<keyof AnalyticsSettings, string>>

const HOST_NAME = /^(?=.{1,253}$)(?:[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?\.)+[a-z]{2,63}$/u

/** The script that sends no page view by itself. */
const MANUAL_SCRIPT = /\/script\.manual\.js$/u

/** The address when it is a plain https address (no credentials, query or fragment). */
function plainAddress(value: string): URL | undefined {
    if (!URL.canParse(value)) {
        return undefined
    }
    const url = new URL(value)
    const plain =
        url.protocol === 'https:' &&
        url.username === '' &&
        url.password === '' &&
        !value.includes('?') &&
        !value.includes('#')
    return plain ? url : undefined
}

/**
 * The analytics settings of a build, from its environment, or `undefined`
 * when none of the variables is set (an empty value counts as not set). It
 * throws when some are missing or one is wrong, with the name of the variable.
 */
export function analyticsOfEnvironment(
    environment: Readonly<Record<string, string | undefined>>
): AnalyticsSettings | undefined {
    const read = (name: string): string => (environment[name] ?? '').trim()
    const values = {
        domain: read(ANALYTICS_VARIABLES.domain),
        script: read(ANALYTICS_VARIABLES.script),
        event: read(ANALYTICS_VARIABLES.event)
    }
    const missing = (Object.keys(values) as (keyof AnalyticsSettings)[]).filter((key) => values[key] === '')
    if (missing.length === 3) {
        return undefined
    }
    if (missing.length > 0) {
        const names = missing.map((key) => ANALYTICS_VARIABLES[key]).join(', ')
        throw new Error(`The analytics settings are incomplete: set ${names}, or none of the three variables.`)
    }
    if (!HOST_NAME.test(values.domain)) {
        throw new Error(`${ANALYTICS_VARIABLES.domain} must be a domain name, such as example.com.`)
    }
    const script = plainAddress(values.script)
    if (script === undefined || !MANUAL_SCRIPT.test(script.pathname)) {
        throw new Error(`${ANALYTICS_VARIABLES.script} must be an https address of a script.manual.js.`)
    }
    // One host for the script and the events: the page talks to the proxy only.
    const event = plainAddress(values.event)
    if (event?.origin !== script.origin) {
        throw new Error(`${ANALYTICS_VARIABLES.event} must be an https address on the host of the script.`)
    }
    return values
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

/** The origin of the proxy, for the content security policy (`script-src` and `connect-src`). */
export function analyticsOrigin(settings: AnalyticsSettings): string {
    return new URL(settings.script).origin
}
