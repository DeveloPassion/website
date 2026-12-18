// `robots.txt` (section 2.3 of the site map): one group that allows every
// crawler on every URL, the Content Signals line decided on 2026-12-17
// (search, AI input and AI training all allowed), and the sitemap.

import { absolute, SITEMAP_PATH } from './paths.ts'

/** The Content Signals of the site: https://contentsignals.org/ */
export const CONTENT_SIGNAL = 'search=yes, ai-input=yes, ai-train=yes'

/** The text of `robots.txt` for the site at an origin. */
export function robotsText(origin?: string): string {
    return [
        '# The content of this site may be used for search, as input to AI answers,',
        '# and to train AI models (Content Signals: https://contentsignals.org/).',
        'User-agent: *',
        `Content-Signal: ${CONTENT_SIGNAL}`,
        'Allow: /',
        '',
        `Sitemap: ${absolute(SITEMAP_PATH, origin)}`,
        ''
    ].join('\n')
}
