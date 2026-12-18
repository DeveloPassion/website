// `sitemap.xml` (section 2.3 of the site map): one file, every page of the
// route table in both languages. Each URL lists all its language versions,
// itself included, and the English one as `x-default`, as the `hreflang`
// links of the pages do.

import { DEFAULT_LANG, LANGS } from '../i18n/lang.ts'
import { ROUTES } from '../i18n/routes.ts'
import { absolute } from './paths.ts'

function xml(text: string): string {
    return text.replace(/&/gu, '&amp;').replace(/</gu, '&lt;').replace(/>/gu, '&gt;').replace(/"/gu, '&quot;')
}

/** The text of `sitemap.xml` for the site at an origin. */
export function sitemapXml(origin?: string): string {
    const lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'
    ]
    for (const route of ROUTES) {
        const alternates = [
            ...LANGS.map((lang) => ({ hreflang: lang, href: absolute(route[lang], origin) })),
            { hreflang: 'x-default', href: absolute(route[DEFAULT_LANG], origin) }
        ]
        for (const lang of LANGS) {
            lines.push('  <url>', `    <loc>${xml(absolute(route[lang], origin))}</loc>`)
            for (const alternate of alternates) {
                lines.push(
                    `    <xhtml:link rel="alternate" hreflang="${alternate.hreflang}" href="${xml(alternate.href)}"/>`
                )
            }
            lines.push('  </url>')
        }
    }
    lines.push('</urlset>', '')
    return lines.join('\n')
}
