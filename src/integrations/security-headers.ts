// Writes `dist/_headers` from the template `public/_headers` after the build:
// the hash of the inline head script comes from the built pages, so that it
// cannot go stale, and the origin of the analytics proxy comes from the
// environment variable `ANALYTICS_ORIGIN` (none: no analytics origin). The
// build stops when a page holds another inline script, or when a mark stays.

import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'

/** The script elements that run code: no `src`, and not a JSON data block. */
export function inlineScripts(html: string): string[] {
    return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/giu)]
        .filter(([, attributes = '']) => !/\bsrc\s*=/iu.test(attributes))
        .filter(([, attributes = '']) => !/\btype\s*=\s*["']?application\/(?:ld\+)?json/iu.test(attributes))
        .map(([, , body = '']) => body)
}

/** The CSP source of a script: `'sha256-<base64>'`. */
export function scriptHash(script: string): string {
    return `'sha256-${createHash('sha256').update(script, 'utf8').digest('base64')}'`
}

/** The origin of the analytics proxy, or an empty string. Anything but an `https` origin stops the build. */
export function analyticsOrigin(value: string | undefined): string {
    if (value === undefined || value.trim() === '') {
        return ''
    }
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' || url.origin !== value.trim().replace(/\/$/u, '')) {
        throw new Error(`ANALYTICS_ORIGIN must be an https origin with no path, got: ${value}`)
    }
    return url.origin
}

/** The template with its marks filled. Comment lines stay as they are. */
export function fillHeaders(template: string, marks: { headScript: string; analytics: string }): string {
    const filled = template
        .split('\n')
        .map((line) => {
            if (line.trimStart().startsWith('#')) {
                return line
            }
            const indent = /^\s*/u.exec(line)?.[0] ?? ''
            const value = line
                .slice(indent.length)
                .replaceAll('{head-script}', marks.headScript)
                .replaceAll('{analytics}', marks.analytics)
                // An empty mark leaves no double space and no space before a semicolon.
                .replace(/ {2,}/gu, ' ')
                .replace(/ +;/gu, ';')
                .trimEnd()
            return indent + value
        })
        .join('\n')
    const left = filled
        .split('\n')
        .filter((line) => !line.trimStart().startsWith('#'))
        .find((line) => /\{[\w-]+\}/u.test(line))
    if (left !== undefined) {
        throw new Error(`A mark of _headers has no value: ${left}`)
    }
    return filled
}

async function htmlFiles(dir: string): Promise<string[]> {
    const files = await readdir(dir, { recursive: true })
    return files.filter((file) => file.endsWith('.html')).map((file) => join(dir, file))
}

export function securityHeaders(): AstroIntegration {
    return {
        name: 'developassion:security-headers',
        hooks: {
            'astro:build:done': async ({ dir, logger }) => {
                const root = fileURLToPath(dir)
                const scripts = new Set<string>()
                for (const file of await htmlFiles(root)) {
                    for (const script of inlineScripts(await readFile(file, 'utf8'))) {
                        scripts.add(script)
                    }
                }
                if (scripts.size !== 1) {
                    throw new Error(
                        `The pages must hold one inline script, the head script; found ${String(scripts.size)} different ones`
                    )
                }
                const [headScript = ''] = scripts
                const target = join(root, '_headers')
                const analytics = analyticsOrigin(process.env['ANALYTICS_ORIGIN'])
                await writeFile(target, fillHeaders(await readFile(target, 'utf8'), { headScript: scriptHash(headScript), analytics }))
                logger.info(`_headers written (head script ${scriptHash(headScript)}${analytics === '' ? '' : `, analytics ${analytics}`})`)
            }
        }
    }
}
