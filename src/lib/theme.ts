// The mode (dark or light) and the theme (Aurora or Signal) of a page.
// Ported from the notes website (`apps/site/src/mode.ts` and `designs.ts`,
// see ORIGIN.md), without its notes features. The labels of the controls come
// from the dictionary through data attributes, so the scripts hold no text.
//
// Mode: `?mode=` wins (not stored), then a stored choice, then the mode of
// the system, and dark when the system states none. Theme: `?design=` wins (and is stored), then the stored
// choice, then Aurora. The head script runs before any style, so a page
// never shows the wrong mode first.

/** The key of the stored mode. */
export const MODE_KEY = 'mode'

/** The key of the stored theme. */
export const DESIGN_KEY = 'design'

/** The query parameter that shows a mode without storing it: `?mode=light`. */
export const MODE_PARAMETER = 'mode'

/** The query parameter that chooses a theme: `?design=signal`. */
export const DESIGN_PARAMETER = 'design'

export type Mode = 'dark' | 'light'

/** The themes, the default theme first. */
export const DESIGNS = [
    { name: 'aurora', label: 'Aurora' },
    { name: 'signal', label: 'Signal' }
] as const

export type Design = (typeof DESIGNS)[number]['name']

export const DEFAULT_DESIGN: Design = 'aurora'

const NAMES: readonly string[] = DESIGNS.map((design) => design.name)

/** The mode of a page, from the stored choice and the mode of the system. */
export function modeOf(stored: string | null, prefersLight: boolean): Mode {
    if (stored === 'dark' || stored === 'light') {
        return stored
    }
    return prefersLight ? 'light' : 'dark'
}

/** The theme of a page: the query wins, then the stored choice, then the default. */
export function designOf(asked: string | null, stored: string | null): Design {
    for (const name of [asked, stored]) {
        if (name !== null && NAMES.includes(name)) {
            return name as Design
        }
    }
    return DEFAULT_DESIGN
}

/**
 * The media query of each `theme-color` element before a script runs: the
 * mode of the system, and dark when the system states none, as `modeOf()`.
 */
export const BAR_MEDIA: Readonly<Record<Mode, string>> = {
    dark: 'not all and (prefers-color-scheme: light)',
    light: '(prefers-color-scheme: light)'
}

/**
 * Shows a mode: the attribute of the root, and the color of the bar of the
 * browser of that mode. The head script runs its text (`toString()`), the
 * mode button calls it: one function, no free name in it.
 */
export function showMode(mode: Mode, page: Document): void {
    page.documentElement.dataset['theme'] = mode
    for (const meta of page.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
        meta.setAttribute('media', meta.dataset['mode'] === mode ? 'all' : 'not all')
    }
}

/** Shows a theme: the default theme (Aurora) is a root with no `data-design`. */
export function showDesign(design: string, page: Document): void {
    if (design === 'aurora') delete page.documentElement.dataset['design']
    else page.documentElement.dataset['design'] = design
}

/** The inline script of the head: it shows the mode and the theme before the first paint. */
export const headScript = `{
    let stored = null
    try {
        stored = localStorage.getItem(${JSON.stringify(MODE_KEY)})
    } catch {}
    // \`?mode=dark\` or \`?mode=light\` shows a mode without storing it (reviews, screenshots).
    const askedMode = new URLSearchParams(location.search).get(${JSON.stringify(MODE_PARAMETER)})
    if (askedMode === 'dark' || askedMode === 'light') stored = askedMode
    ;(${showMode.toString()})(
        (${modeOf.toString()})(stored, matchMedia('(prefers-color-scheme: light)').matches),
        document
    )
    try {
        const names = ${JSON.stringify(NAMES)}
        const asked = new URLSearchParams(location.search).get(${JSON.stringify(DESIGN_PARAMETER)})
        const kept = localStorage.getItem(${JSON.stringify(DESIGN_KEY)})
        if (asked !== null && names.includes(asked)) localStorage.setItem(${JSON.stringify(DESIGN_KEY)}, asked)
        const design = [asked, kept].find((name) => name !== null && names.includes(name)) ?? ${JSON.stringify(DEFAULT_DESIGN)}
        ;(${showDesign.toString()})(design, document)
    } catch {}
}`
