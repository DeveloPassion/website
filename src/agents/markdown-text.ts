// The pieces of a Markdown document for agents: escaped text, links on the
// canonical origin, lists and the front matter.

import { absolute } from './paths.ts'

/** A text as Markdown text: the signs that would start markup are escaped. */
export function text(value: string): string {
    return value.replace(/[\\`*_[\]<>]/gu, (sign) => `\\${sign}`).replace(/^([#>+-]|\d+\.)(?=\s)/u, '\\$1')
}

/** A URL of a link: a site path becomes an absolute URL on the canonical origin. */
export function url(href: string, origin?: string): string {
    if (/^(?:https?:|mailto:)/u.test(href)) return href
    return absolute(href, origin)
}

/** A Markdown link. The label is escaped; a parenthesis in the URL is encoded. */
export function link(label: string, href: string, origin?: string): string {
    return `[${text(label)}](${url(href, origin).replaceAll('(', '%28').replaceAll(')', '%29')})`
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
