// The data attributes of the links that the analytics count (section 4.6 of
// the site map): a click on the email address and a click on the booking
// link, with the page of the click. A later step sends them to Plausible.

import type { PageId } from '../i18n/routes.ts'

export type EventName = 'contact_email' | 'booking'

/** The page of a click: a page of the route table, or the not found page. */
export type EventPage = PageId | 'not-found'

export interface EventAttributes {
    readonly 'data-event': EventName
    readonly 'data-event-page': EventPage
}

/** The attributes of a link that the analytics count: spread them on the `<a>`. */
export function trackEvent(event: EventName, page: EventPage): EventAttributes {
    return { 'data-event': event, 'data-event-page': page }
}
