// The loader of the command palette, on every page. It is small and names
// nothing of the palette: the palette code and the entries of the language of
// the page load at the first opening, with one dynamic import of a file.
//
// What opens the palette: an element with `data-palette-open` (the search
// button of the header, the button of the not found page), `/` outside a
// field, and Ctrl or Cmd plus K anywhere. Ported from the loader of the notes
// website (see ORIGIN.md), without its search form and its graph keys.
//
// A phone shows its keyboard only for a focus in the tap itself, and the
// import comes after the tap: while the palette loads, a hidden field holds the
// focus and what the reader types, and the palette takes both.
//
// With no script, the openers are hidden (`@media (scripting: none)` in
// `src/styles/palette.css`): the not found page keeps its links to the main
// pages, and every page keeps its navigation.

import type { PaletteHandle } from './palette.ts'

/** The attribute of an element that opens the palette. */
export const PALETTE_OPENER = 'data-palette-open'

/** The DOM event that the document gets at each opening, with `{ via: 'button' | 'key' }`. */
export const PALETTE_OPENED = 'palette-open'

/** The attribute of a shortcut label, with the label for Apple devices as its value. */
export const APPLE_SHORTCUT = 'data-shortcut-apple'

/** What the loader reads of a key. */
export interface KeyFacts {
    readonly key: string
    readonly ctrlKey: boolean
    readonly metaKey: boolean
    readonly altKey: boolean
    readonly shiftKey: boolean
    readonly repeat: boolean
    readonly isComposing: boolean
    readonly defaultPrevented: boolean
    /** True when the focus is in a field. */
    readonly inField: boolean
}

/**
 * True when a key opens the palette: `/` outside a field, with no Ctrl, Alt
 * or Cmd (Shift is fine: an AZERTY keyboard needs it for `/`); Ctrl or Cmd
 * plus K anywhere, with no Shift or Alt.
 */
export function opensPalette(event: KeyFacts): boolean {
    if (event.repeat || event.isComposing || event.defaultPrevented) return false
    if (event.key === '/') {
        return !event.inField && !event.ctrlKey && !event.metaKey && !event.altKey
    }
    return event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey
}

/** True on a Mac, an iPhone or an iPad: the shortcut reads "⌘ K" there. */
export function isApple(navigator: { readonly platform?: string; readonly userAgent?: string }): boolean {
    const data = (navigator as { userAgentData?: { platform?: string } }).userAgentData
    const platform = data?.platform ?? navigator.platform ?? ''
    return /mac|iphone|ipad|ipod/iu.test(platform) || /iphone|ipad|ipod/iu.test(navigator.userAgent ?? '')
}

const FIELD = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

/** Makes the palette of a page: what the loader gets from the import. */
export type PaletteMaker = (document: Document) => PaletteHandle

/** The palette code with the entries of the language of the page: one dynamic import. */
async function loadPalette(document: Document): Promise<PaletteMaker> {
    const module =
        document.documentElement.lang === 'fr' ? await import('./bundle-fr.ts') : await import('./bundle-en.ts')
    return module.makePalette
}

function elementOf(target: EventTarget | null): Element | null {
    return target !== null && 'closest' in target ? (target as Element) : null
}

/** The name of an opener, for the field that waits while the palette loads. */
function nameOf(opener: Element | null): string {
    return opener?.getAttribute('aria-label') ?? opener?.textContent?.trim() ?? ''
}

/**
 * Starts the loader on a page.
 *
 * @param load gives the function that makes the palette; the tests give their own
 */
export function startPaletteLoader(
    document: Document,
    load: (document: Document) => Promise<PaletteMaker> = loadPalette
): void {
    const apple = isApple(document.defaultView?.navigator ?? {})
    for (const label of document.querySelectorAll<HTMLElement>(`[${APPLE_SHORTCUT}]`)) {
        if (apple) label.textContent = label.getAttribute(APPLE_SHORTCUT)
    }
    for (const opener of document.querySelectorAll<HTMLElement>(`[${PALETTE_OPENER}]`)) {
        opener.setAttribute('aria-haspopup', 'dialog')
        opener.setAttribute('aria-keyshortcuts', apple ? '/ Meta+K' : '/ Control+K')
    }

    let palette: PaletteHandle | undefined
    let loading: Promise<PaletteHandle> | undefined
    /** The field that holds the focus while an opening waits for the palette. */
    let wait: HTMLInputElement | undefined
    let waitOpener: HTMLElement | null = null

    const open = (opener: HTMLElement | null): void => {
        if (palette !== undefined) {
            palette.open(opener, '')
            return
        }
        if (wait !== undefined) {
            // A second click or key while the palette loads.
            wait.focus({ preventScroll: true })
            return
        }
        waitOpener = opener
        const field = document.createElement('input')
        field.type = 'text'
        field.className = 'sr-only'
        field.setAttribute('aria-label', nameOf(document.querySelector(`[${PALETTE_OPENER}]`)))
        field.autocomplete = 'off'
        // A smaller text makes a phone zoom into the field; fixed at the top, the page does not move.
        field.style.fontSize = '16px'
        field.style.position = 'fixed'
        field.style.top = '0px'
        field.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape' || wait !== field) return
            // Escape cancels the opening; the palette still loads for the next one.
            event.preventDefault()
            wait = undefined
            field.remove()
            waitOpener?.focus()
        })
        wait = field
        document.body.append(field)
        field.focus({ preventScroll: true })
        loading ??= load(document).then((make) => make(document))
        loading.then(
            (made) => {
                palette = made
                const waited = wait
                wait = undefined
                if (waited === undefined) return
                // The palette takes the focus from the field: a phone keeps its keyboard.
                made.open(waitOpener, waited.value)
                waited.remove()
            },
            () => {
                // The palette did not load (offline, a new release): the next opening tries again.
                loading = undefined
                const waited = wait
                wait = undefined
                waited?.remove()
                waitOpener?.focus()
            }
        )
    }

    // Each opening tells the page, for the analytics (`src/analytics/track.ts`).
    // It never stops an opening.
    const opened = (via: 'button' | 'key'): void => {
        try {
            const view = document.defaultView
            if (view !== null) document.dispatchEvent(new view.CustomEvent(PALETTE_OPENED, { detail: { via } }))
        } catch {
            // No count: the palette opens all the same.
        }
    }

    document.addEventListener('click', (event) => {
        const opener = elementOf(event.target)?.closest<HTMLElement>(`[${PALETTE_OPENER}]`)
        if (opener === null || opener === undefined) return
        event.preventDefault()
        opened('button')
        open(opener)
    })
    document.addEventListener('keydown', (event) => {
        const inField = elementOf(event.target)?.closest(FIELD) != null
        const facts: KeyFacts = {
            key: event.key,
            ctrlKey: event.ctrlKey,
            metaKey: event.metaKey,
            altKey: event.altKey,
            shiftKey: event.shiftKey,
            repeat: event.repeat,
            isComposing: event.isComposing,
            defaultPrevented: event.defaultPrevented,
            inField
        }
        if (!opensPalette(facts)) return
        event.preventDefault()
        opened('key')
        const focused = document.activeElement
        open(focused === null || focused === document.body ? null : (focused as HTMLElement))
    })
}
