// The page views and the events of the analytics (section 4.6 of the site
// map), sent to Plausible through `window.plausible`. The page view part is
// ported from the notes website (see ORIGIN.md).
//
// Nothing happens on a page without the analytics tag (a build without the
// settings, `src/analytics/settings.ts`): no queue, no event. Until the script
// of the proxy loads, `window.plausible` is a queue that the script sends when
// it loads. A call never throws: the analytics never break a page.
//
// What the module counts:
// 1. A page view of each page, in both languages. The not found page sends
//    `/404` as its address, with the missing path as the property `path`.
// 2. A click on a link with `data-event` (the email address, the booking
//    link, a file of the media kit), with its page and its file.
// 3. A click on a link to another site (`link_out`), with the host of the
//    target and the page.
// 4. An opening of the command palette (`palette_open`, the event
//    `PALETTE_OPENED` of `src/palette/loader.ts`).
// The newsletter form sends its own event (`src/newsletter/form.ts`).

import { EVENT_PAGE, isEventName, type EventName } from '../lib/events.ts'
import { PALETTE_OPENED } from '../palette/loader.ts'

/** The path that the not found page sends as its page view. */
export const NOT_FOUND_PATH = '/404'

/** The page of the not found page in `data-event-page`. */
export const NOT_FOUND_PAGE = 'not-found'

/** The page of an event whose element has no page around it. */
export const UNKNOWN_PAGE = 'unknown'

/** The properties of an event: texts only. */
export type EventProps = Readonly<Record<string, string>>

/** An event to send. */
export interface TrackedEvent {
    readonly name: EventName
    readonly props: EventProps
}

interface PlausibleOptions {
    readonly u?: string
    readonly props?: EventProps
}

type Plausible = ((event: string, options?: PlausibleOptions) => void) & { q?: unknown[][] }

type AnalyticsWindow = Window & { plausible?: Plausible }

/** The analytics tag of the page: the script of the proxy, which only a build with the settings writes. */
export function analyticsOn(document: Document): boolean {
    return document.querySelector('script[data-domain][data-api]') !== null
}

/** `window.plausible`: the script of the proxy, or the queue that waits for it. */
function plausibleOf(window: AnalyticsWindow): Plausible {
    window.plausible ??= Object.assign(
        function queue(...args: unknown[]) {
            const self = window.plausible as Plausible
            ;(self.q ??= []).push(args)
        },
        { q: [] as unknown[][] }
    )
    return window.plausible
}

/** Sends an event, when the page has the analytics. It never throws. */
export function track(name: EventName, props: EventProps, window: Window): void {
    try {
        if (!analyticsOn(window.document)) return
        plausibleOf(window)(name, { props })
    } catch {
        // No analytics: the page works all the same.
    }
}

/** The page of an element: its own `data-event-page`, or the one of the body. */
export function pageOf(element: Element | null): string {
    return element?.closest(`[${EVENT_PAGE}]`)?.getAttribute(EVENT_PAGE) ?? UNKNOWN_PAGE
}

/** A host without its `www.`: `www.developassion.be` and `developassion.be` are one site. */
function siteOf(host: string): string {
    return host.toLowerCase().replace(/^www\./u, '')
}

/**
 * The event of a click on an element, or `undefined`. A link with
 * `data-event` sends that event; any other link to another site sends
 * `link_out` with the host of its target. A link of the site, an anchor or an
 * address that is not a web address (`mailto:` without `data-event`) sends
 * nothing.
 */
export function eventOf(target: Element, here: URL): TrackedEvent | undefined {
    const named = target.closest('[data-event]')
    if (named !== null) {
        const name = named.getAttribute('data-event') ?? ''
        if (!isEventName(name)) return undefined
        const file = named.getAttribute('data-event-file')
        return { name, props: { page: pageOf(named), ...(file === null ? {} : { file }) } }
    }
    const link = target.closest('a[href]')
    if (link === null) return undefined
    const href = link.getAttribute('href') ?? ''
    if (!URL.canParse(href, here)) return undefined
    const url = new URL(href, here)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined
    if (siteOf(url.hostname) === siteOf(here.hostname)) return undefined
    return { name: 'link_out', props: { host: url.hostname, page: pageOf(link) } }
}

/** The page view of the page: its own address, or `/404` with the missing path. */
export function pageView(document: Document): PlausibleOptions | undefined {
    if (document.body.getAttribute(EVENT_PAGE) !== NOT_FOUND_PAGE) return undefined
    const location = document.location
    return { u: `${location.origin}${NOT_FOUND_PATH}`, props: { path: location.pathname } }
}

function elementOf(target: EventTarget | null): Element | null {
    return target !== null && 'closest' in target ? (target as Element) : null
}

/**
 * Starts the analytics of a page: the page view, then the events. The
 * manual script counts no page that the browser shows again from its
 * back-forward cache, and a page that opens hidden (a tab in the
 * background, a prerender) sends its first view when it first shows, as the
 * plain script does. False when the page has no analytics.
 */
export function startAnalytics(document: Document, window: Window): boolean {
    if (!analyticsOn(document)) return false
    const analyticsWindow = window as AnalyticsWindow
    const view = (): void => {
        try {
            const options = pageView(document)
            if (options === undefined) {
                plausibleOf(analyticsWindow)('pageview')
            } else {
                plausibleOf(analyticsWindow)('pageview', options)
            }
        } catch {
            // No analytics: the page works all the same.
        }
    }
    if (document.visibilityState === 'visible') {
        view()
    } else {
        const first = (): void => {
            if (document.visibilityState !== 'visible') return
            document.removeEventListener('visibilitychange', first)
            view()
        }
        document.addEventListener('visibilitychange', first)
    }
    window.addEventListener('pageshow', (event) => {
        if ((event as PageTransitionEvent).persisted) view()
    })

    const here = new URL(document.location.href)
    const click = (event: Event): void => {
        // A middle click opens a link too; a right click does not.
        if (event.type === 'auxclick' && (event as MouseEvent).button !== 1) return
        const target = elementOf(event.target)
        if (target === null) return
        const tracked = eventOf(target, here)
        if (tracked !== undefined) track(tracked.name, tracked.props, window)
    }
    // The capture phase: a handler that stops the click never hides it from the count.
    document.addEventListener('click', click, { capture: true })
    document.addEventListener('auxclick', click, { capture: true })
    document.addEventListener(PALETTE_OPENED, (event) => {
        const detail = (event as CustomEvent<{ via?: string } | null>).detail
        track('palette_open', { page: pageOf(document.body), via: detail?.via ?? 'button' }, window)
    })
    return true
}
