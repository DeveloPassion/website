// The pieces of a Markdown document for agents: escaped text, links on the
// canonical origin, lists and the front matter.

import { absolute } from './paths.ts'

/** A run of white space that holds a line break or another control character. */
const BREAK = /\s*[\p{Cc}\p{Zl}\p{Zp}][\s\p{Cc}\p{Zl}\p{Zp}]*/gu

/** Invisible format characters: zero-width spaces and joiners, the bidirectional controls, soft hyphens, tag characters. */
const FORMAT = /\p{Cf}/gu

/**
 * A text as inline Markdown text: with no invisible format character, on one
 * line (a line break, with the white space around it, becomes one space, or
 * nothing at an end), and the signs that would start markup are escaped.
 */
export function text(value: string): string {
    const visible = value.replace(FORMAT, '')
    return visible
        .replace(BREAK, (run: string, at: number) => (at === 0 || at + run.length === visible.length ? '' : ' '))
        .replace(/[\\`*_[\]<>]/gu, (sign) => `\\${sign}`)
        .replace(/^([#>+-]|\d+\.)(?=\s)/u, '\\$1')
}

/** The signs of a URL that would end a Markdown link or break its line: encoded. */
const URL_SIGNS = /[\s\p{Cc}\p{Zl}\p{Zp}<>]/gu

/** A URL of a link: a site path becomes an absolute URL on the canonical origin. */
export function url(href: string, origin?: string): string {
    if (/^(?:https?:|mailto:)/u.test(href)) return href
    return absolute(href, origin)
}

/** A Markdown link. The label is escaped; a parenthesis, white space or an angle bracket in the URL is encoded. */
export function link(label: string, href: string, origin?: string): string {
    const target = url(href, origin).replaceAll('(', '%28').replaceAll(')', '%29').replace(URL_SIGNS, (sign) => encodeURIComponent(sign))
    return `[${text(label)}](${target})`
}

/** A bulleted list. */
export function list(items: readonly string[]): string {
    return items.map((item) => `- ${item}`).join('\n')
}

/** A YAML front matter block: each value as a JSON string, which YAML reads as a double-quoted string. */
export function frontMatter(fields: Readonly<Record<string, string>>): string {
    return ['---', ...Object.entries(fields).map(([key, value]) => `${key}: ${JSON.stringify(value)}`), '---'].join('\n')
}

/** The blocks of a document, joined by one empty line. Empty blocks drop out. */
export function blocks(parts: readonly (string | undefined | false)[]): string {
    return `${parts.filter((part): part is string => typeof part === 'string' && part.trim() !== '').join('\n\n')}\n`
}
