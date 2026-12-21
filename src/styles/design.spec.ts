// The guards of the design: tokens only in components, and the contrast of
// the token pairs of each theme in both modes (WCAG 2.2 AA). The logic is
// ported from the notes website (`apps/site/src/design.spec.ts`, see
// ORIGIN.md); the pairs are the ones of this site.

import { describe, expect, test } from 'bun:test'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BAR_COLORS } from './themes/bar.ts'

const SOURCE = fileURLToPath(new URL('..', import.meta.url))
const THEMES_FOLDER = join(SOURCE, 'styles', 'themes')

/** Each theme, with the selectors of its dark and its light block: the default theme first. */
const THEMES = [
    { name: 'aurora', dark: ":root,\n[data-theme='dark']", light: "[data-theme='light']" },
    {
        name: 'signal',
        dark: ":root[data-design='signal']",
        light: ":root[data-design='signal'][data-theme='light']"
    }
] as const

/** The files of the site that hold markup, scripts or styles, except the theme values and the contract. */
async function componentFiles(): Promise<string[]> {
    const files = await readdir(SOURCE, { recursive: true })
    return files
        .filter((file) => /\.(astro|css|ts)$/u.test(file))
        .filter((file) => !file.startsWith(join('styles', 'themes')))
        .filter((file) => file !== join('styles', 'tokens.css'))
        // The `@font-face` rule names the font of the token `--theme-font-sans`.
        .filter((file) => file !== join('styles', 'fonts.css'))
        .filter((file) => !file.endsWith('.spec.ts'))
        .map((file) => join(SOURCE, file))
}

const PALETTE =
    'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'

/** Raw values that a component must not hold. */
const RAW = [
    ['a hex color', /(?<![&\w])#[0-9a-fA-F]{3,8}\b(?![\w-])/u],
    ['a color function', /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(/u],
    [
        'a color of the Tailwind palette',
        new RegExp(
            `\\b(?:bg|text|border(?:-[trblxyse])?|from|to|via|fill|stroke|ring(?:-offset)?|outline|decoration|divide|shadow|accent|caret|placeholder)-(?:white|black|(?:${PALETTE})-\\d{2,3})\\b`,
            'u'
        )
    ],
    [
        'a named color in an attribute or a style',
        new RegExp(
            `(?:\\b(?:fill|stroke|color)\\s*=\\s*['"]|(?:color|background(?:-color)?|fill|stroke|border(?:-color)?)\\s*:\\s*)(?:white|black|${PALETTE})\\b`,
            'iu'
        )
    ],
    ['a variable of a theme outside the theme', /var\(--theme-|--theme-[a-z-]+\)/u],
    ['a font family that is not a token', /font-family\s*:(?!\s*var\()/u]
] as const

describe('tokens only', () => {
    test('no component holds a raw color or font', async () => {
        const found: string[] = []
        for (const file of await componentFiles()) {
            const lines = (await readFile(file, 'utf8')).split('\n')
            for (const [index, line] of lines.entries()) {
                for (const [name, pattern] of RAW) {
                    if (pattern.test(line)) {
                        found.push(`${relative(SOURCE, file)}:${String(index + 1)}: ${name}`)
                    }
                }
            }
        }
        expect(found).toEqual([])
    })

    // The guard must see what it looks for.
    test.each([
        ['color: #37404c', 'a hex color'],
        ['color: rgb(0 0 0)', 'a color function'],
        ["class='text-gray-500'", 'a color of the Tailwind palette'],
        ["style='color: white'", 'a named color in an attribute or a style'],
        ['background: var(--theme-surface)', 'a variable of a theme outside the theme'],
        ['font-family: Arial', 'a font family that is not a token']
    ])('sees %s', (line, name) => {
        expect(RAW.filter(([, pattern]) => pattern.test(line)).map(([raw]): string => raw)).toContain(name)
    })

    test.each([["href='#content'"], ['color: var(--muted)'], ['font-family: var(--font)'], ["fill='currentColor'"]])(
        'lets %s pass',
        (line) => {
            expect(RAW.filter(([, pattern]) => pattern.test(line))).toEqual([])
        }
    )

})

describe('reduced motion', () => {
    // WCAG 2.3.3 and AGENTS.md rule 8: no motion when the reader asks for less.
    // `*` alone does not match a pseudo-element, and the strip of the header is one.
    test('the reduced motion block stops the animations and transitions of elements and pseudo-elements', async () => {
        const css = (await readFile(join(SOURCE, 'styles', 'components.css'), 'utf8')).replaceAll('\r\n', '\n')
        const start = css.indexOf('@media (prefers-reduced-motion: reduce) {')
        expect(start).toBeGreaterThanOrEqual(0)
        const block = css.slice(start, css.indexOf('\n}', start))
        const selector = block.slice(block.indexOf('{') + 1, block.indexOf('{', block.indexOf('{') + 1))
        const selectors = selector
            .replace(/\/\*[\s\S]*?\*\//gu, '')
            .split(',')
            .map((part) => part.trim())
        expect(selectors).toEqual(expect.arrayContaining(['*', '*::before', '*::after']))
        expect(block).toContain('animation: none !important')
        expect(block).toContain('transition: none !important')
    })
})

/** The text of the block whose selector is given. */
async function themeBlock(selector: string, file: string): Promise<string> {
    const css = await readFile(file, 'utf8')
    const start = css.replaceAll('\r\n', '\n').indexOf(`${selector} {`)
    expect(start).toBeGreaterThanOrEqual(0)
    const text = css.replaceAll('\r\n', '\n')
    return text.slice(start, text.indexOf('\n}', start))
}

/** The colors of one block of a theme: hex values and `rgb()` values, with or without alpha. */
async function themeValues(selector: string, file: string): Promise<Map<string, string>> {
    const block = await themeBlock(selector, file)
    return new Map(
        [...block.matchAll(/--theme-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6}|rgb\([^)]*\))\s*;/gu)].map(([, name = '', value = '']) => [
            name,
            value
        ])
    )
}

interface Color {
    readonly rgb: readonly [number, number, number]
    readonly alpha: number
}

/** A color of a theme: `#rrggbb`, `rgb(r g b)` or `rgb(r g b / a)`. */
function parseColor(value: string): Color {
    if (value.startsWith('#')) {
        const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => Number.parseInt(value.slice(at, at + 2), 16))
        return { rgb: [r, g, b], alpha: 1 }
    }
    const match = /^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*(?:\/\s*([\d.]+)(%?)\s*)?\)$/u.exec(value)
    if (match === null) {
        throw new Error(`Not a color: ${value}`)
    }
    const [, r = '0', g = '0', b = '0', a, percent] = match
    const alpha = a === undefined ? 1 : Number(a) / (percent === '%' ? 100 : 1)
    return { rgb: [Number(r), Number(g), Number(b)], alpha }
}

/** A color with alpha laid on an opaque surface: the color that the eye sees. */
function over(color: Color, surface: Color): Color {
    const mix = (at: 0 | 1 | 2): number => color.rgb[at] * color.alpha + surface.rgb[at] * (1 - color.alpha)
    return { rgb: [mix(0), mix(1), mix(2)], alpha: 1 }
}

/** The names of the variables of one block of a theme. */
async function themeNames(selector: string, file: string): Promise<string[]> {
    const block = await themeBlock(selector, file)
    return [...block.matchAll(/--theme-([a-z0-9-]+):/gu)].map(([, name = '']) => name)
}

/** The relative luminance of an opaque color (WCAG 2.2). */
function luminance(color: Color): number {
    const [r = 0, g = 0, b = 0] = color.rgb.map((value) => {
        const channel = value / 255
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** The contrast of a color (alpha allowed) on an opaque surface. */
function contrast(one: string, surface: string): number {
    const fill = parseColor(surface)
    if (fill.alpha !== 1) {
        throw new Error(`A surface must be opaque: ${surface}`)
    }
    const [light, dark] = [luminance(over(parseColor(one), fill)), luminance(fill)].sort((a, b) => b - a)
    return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05)
}

/**
 * The surfaces that text and controls lie on: the page, the bar and the
 * cards, the raised surface (`--surface-up`), the well of the footer and of
 * the bands, and the glow, the decoration of the page and of a band.
 */
const SURFACES = ['background', 'surface', 'surface-elevated', 'well', 'glow', 'warm-glow']

/** Each pair that must pass, with its minimum: text 4.5, a part of the interface 3 (WCAG 1.4.3, 1.4.11). */
const PAIRS: readonly (readonly [string, string, number])[] = [
    // Text, and the slogan of the band.
    ...['primary', 'muted', 'link', 'link-hover', 'nav-hover', 'eyebrow', 'slogan'].flatMap((text) =>
        SURFACES.map((surface) => [text, surface, 4.5] as const)
    ),
    // The focus ring, and the line under a link.
    ...['focus', 'link-decoration', 'link-decoration-end'].flatMap((line) =>
        SURFACES.map((surface) => [line, surface, 3] as const)
    ),
    // The edge of a field and of a select (WCAG 1.4.11).
    ...SURFACES.map((surface) => ['field-border', surface, 3] as const),
    // The flower of the header is a graphic on the bar (the surface).
    ['brand', 'surface', 3],
    // The initials of an avatar on its fill.
    ...[1, 2, 3, 4].map((hue) => ['on-avatar', `avatar-${String(hue)}`, 4.5] as const),
    // The text of a button on its fill, at rest and under the pointer.
    ['on-secondary', 'secondary', 4.5],
    ['on-secondary', 'secondary-hover', 4.5]
]

function failingPairs(values: ReadonlyMap<string, string>): string[] {
    return PAIRS.flatMap(([text, fill, minimum]) => {
        const one = values.get(text)
        const two = values.get(fill)
        if (one === undefined || two === undefined) {
            return [`${text} on ${fill}: a value is missing`]
        }
        const ratio = contrast(one, two)
        return ratio < minimum ? [`${text} on ${fill}: ${ratio.toFixed(2)}`] : []
    })
}

describe('contrast of the themes', () => {
    test.each(
        THEMES.flatMap((theme) => (['dark', 'light'] as const).map((mode) => [theme.name, mode, theme[mode]] as const))
    )('every pair of %s passes WCAG AA in the %s mode', async (name, _mode, selector) => {
        const values = await themeValues(selector, join(THEMES_FOLDER, `${name}.css`))
        expect(failingPairs(values)).toEqual([])
    })

    // The second theme gives every value of the contract in each mode: its
    // dark block the dark and the shared values of Aurora, its light block the light values.
    test('signal gives every variable of aurora', async () => {
        const aurora = join(THEMES_FOLDER, 'aurora.css')
        const signal = join(THEMES_FOLDER, 'signal.css')
        const shared = await themeNames(':root', aurora)
        const dark = await themeNames(THEMES[0].dark, aurora)
        const light = await themeNames(THEMES[0].light, aurora)
        expect((await themeNames(THEMES[1].dark, signal)).sort()).toEqual([...dark, ...shared].sort())
        expect((await themeNames(THEMES[1].light, signal)).sort()).toEqual([...light].sort())
    })

    test.each(['dark', 'light'] as const)('the bar of the browser has the surface of the %s mode', async (mode) => {
        const values = await themeValues(THEMES[0][mode], join(THEMES_FOLDER, 'aurora.css'))
        expect(BAR_COLORS[mode]).toBe(values.get('surface') as '#1d2338' | '#ffffff')
    })

    test('measures a known pair', () => {
        expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 5)
        expect(contrast('#ffffff', '#37404c')).toBeCloseTo(10.5, 1)
    })

    test('measures a color with alpha on its surface', () => {
        expect(contrast('rgb(255 255 255)', '#000000')).toBeCloseTo(21, 5)
        expect(contrast('rgb(0 0 0 / 0)', '#ffffff')).toBeCloseTo(1, 5)
        // Half black on white is #808080: 3.95:1.
        expect(contrast('rgb(0 0 0 / 0.5)', '#ffffff')).toBeCloseTo(contrast('#808080', '#ffffff'), 1)
        expect(contrast('rgb(0 0 0 / 50%)', '#ffffff')).toBeCloseTo(contrast('rgb(0 0 0 / 0.5)', '#ffffff'), 5)
        expect(() => contrast('#000000', 'rgb(0 0 0 / 0.5)')).toThrow()
    })
})
