// The facts of the privacy policy and of the accessibility statement that are
// not text: their dates (`YYYY-MM-DD`) and the links to other sites. The two
// pages and their Markdown forms read this file, and show the dates with
// `formatDate()` and the long month.

import type { Text } from '../i18n/lang.ts'

export interface PrivacyPolicy {
    /**
     * The day of the last update of the policy. At the launch it is set to the
     * day of the switch; after that it changes only when the text of the
     * policy changes, never at a rebuild.
     */
    readonly updated: string
    /** The privacy policy of Cloudflare, which sets how long the server logs stay. */
    readonly cloudflarePolicy: string
    /** The Belgian Data Protection Authority, for a complaint: its site in each language. */
    readonly authority: Text
}

export const PRIVACY_POLICY: PrivacyPolicy = {
    updated: '2026-12-20',
    cloudflarePolicy: 'https://www.cloudflare.com/privacypolicy/',
    authority: {
        en: 'https://www.dataprotectionauthority.be/',
        fr: 'https://www.autoriteprotectiondonnees.be/'
    }
}

export interface AccessibilityStatement {
    /** The day the statement was written. */
    readonly written: string
    /** The day of the last check of the site. */
    readonly checked: string
}

export const ACCESSIBILITY_STATEMENT: AccessibilityStatement = {
    written: '2026-12-18',
    checked: '2026-12-18'
}
