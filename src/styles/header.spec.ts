// The guards of the header on two lines: with the text spacing of a reader
// (WCAG 1.4.12), the header row takes a second line instead of pushing its
// controls past the edge, and what sits under the sticky header follows its
// height. The layout itself is measured in a browser, outside the repository.

import { describe, expect, test } from 'bun:test'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const STYLES = fileURLToPath(new URL('.', import.meta.url))
const SCRIPT = fileURLToPath(new URL('../scripts/controls.ts', import.meta.url))

interface Rule {
    file: string
    selector: string
    body: string
}

/** The innermost rules of a stylesheet, with their selector and their declarations. */
function rules(file: string, css: string): Rule[] {
    const plain = css.replace(/\/\*[\s\S]*?\*\//gu, '')
    return [...plain.matchAll(/([^{}]+)\{([^{}]*)\}/gu)].map((match) => ({
        file,
        selector: (match[1] ?? '').trim(),
        body: match[2] ?? ''
    }))
}

async function allRules(): Promise<Rule[]> {
    const files = (await readdir(STYLES, { recursive: true })).filter((file) => file.endsWith('.css'))
    const found: Rule[] = []
    for (const file of files) found.push(...rules(file, await readFile(join(STYLES, file), 'utf8')))
    return found
}

const declares = (body: string, property: string): string | undefined =>
    new RegExp(`(?:^|[;\\s])${property}\\s*:\\s*([^;]+)`, 'u').exec(body)?.[1]?.trim()

describe('the header on two lines', () => {
    test('the header row can wrap, and no fixed height or hidden overflow cuts it', async () => {
        const all = await allRules()
        const row = all.filter((rule) => rule.selector.split(',').some((part) => part.trim() === '.header-row'))
        expect(row.length).toBeGreaterThan(0)
        expect(row.some((rule) => declares(rule.body, 'flex-wrap') === 'wrap')).toBe(true)
        expect(row.some((rule) => declares(rule.body, 'min-height') !== undefined)).toBe(true)
        const cuts = all
            .filter((rule) => /\.site-header\s*$|\.header-row\s*$/u.test(rule.selector))
            .flatMap((rule) =>
                (['height', 'max-height', 'overflow', 'overflow-x', 'overflow-y'] as const)
                    .filter((property) => {
                        const value = declares(rule.body, property)
                        return value !== undefined && (property.includes('height') || /hidden|clip/u.test(value))
                    })
                    .map((property) => `${rule.file}: ${rule.selector} { ${property} }`)
            )
        expect(cuts).toEqual([])
    })

    test('the controls of a second line keep the right edge', async () => {
        const controls = (await allRules()).filter((rule) => rule.selector === '.controls')
        expect(controls.some((rule) => declares(rule.body, 'margin-inline-start') === 'auto')).toBe(true)
    })

    test('the anchor offset and the sticky asides follow the height of the header', async () => {
        const all = await allRules()
        const html = all.find((rule) => rule.selector === 'html' && declares(rule.body, 'scroll-padding-top') !== undefined)
        expect(declares(html?.body ?? '', 'scroll-padding-top')).toContain('var(--header-block-size')
        const fixed = all
            .filter((rule) => declares(rule.body, 'position') === 'sticky' && !rule.selector.endsWith('.site-header'))
            .filter((rule) => !(declares(rule.body, 'top') ?? '').includes('var(--header-block-size'))
            .map((rule) => `${rule.file}: ${rule.selector}`)
        expect(fixed).toEqual([])
        expect(await readFile(SCRIPT, 'utf8')).toContain("'--header-block-size'")
    })
})
