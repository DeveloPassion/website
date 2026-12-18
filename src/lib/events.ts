// The events that the analytics count (section 4.6 of the site map), and the
// data attributes of the links that send them. A link with `data-event` sends
// that event on a click, with the page of the click (`data-event-page`, on the
// link or on the body) and, for a file, its name (`data-event-file`). The
// script that reads them is `src/analytics/track.ts`; the list of the events
// and their properties for the goals of Plausible is in the README.

import type { PageId } from '../i18n/routes.ts'

/** The events of the site. */
export const EVENT_NAMES = [
    /** A click on the email address. Properties: `page`. */
    'contact_email',
    /** A click on the booking link. Properties: `page`. */
    'booking',
    /** A click on a file of the media kit. Properties: `page`, `file`. */
    'media_kit_download',
    /** A click on a link to another site. Properties: `page`, `host`. */
    'link_out',
    /** An opening of the command palette. Properties: `page`, `via` (`button` or `key`). */
    'palette_open',
    /** A submit of the newsletter form. Properties: `page`, `result`. */
    'newsletter_submit'
] as const

export type EventName = (typeof EVENT_NAMES)[number]

/** The events that a link names in its `data-event` attribute. */
export type LinkEventName = 'contact_email' | 'booking' | 'media_kit_download'

/** The page of a click: a page of the route table, or the not found page. */
export type EventPage = PageId | 'not-found'

/** The attribute that names the page of an event: on a link, or on the body for every event of the page. */
export const EVENT_PAGE = 'data-event-page'

export interface EventAttributes {
    readonly 'data-event': LinkEventName
    readonly 'data-event-page': EventPage
}

/** The attributes of a link that the analytics count: spread them on the `<a>`. */
export function trackEvent(event: LinkEventName, page: EventPage): EventAttributes {
    return { 'data-event': event, 'data-event-page': page }
}

/** True when a text is the name of an event of the site. */
export function isEventName(name: string): name is EventName {
    return (EVENT_NAMES as readonly string[]).includes(name)
}
