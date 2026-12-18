// The behaviour of the palette with the keyboard, in a DOM (happy-dom): the
// loader, the keys, the combobox and the listbox, the live status, Escape and
// the focus return. The manual steps in a real browser are in the README.

import { afterEach, describe, expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import type { Lang } from '../i18n/lang.ts'
import { paletteData } from './entries.ts'
import { isApple, opensPalette, startPaletteLoader, type KeyFacts } from './loader.ts'
import { createPalette, pageHooks, type PageHooks, type Palette } from './palette.ts'

const windows: Window[] = []

afterEach(async () => {
    for (const window of windows.splice(0)) await window.happyDOM.close()
})

interface Page {
    readonly document: Document
    readonly window: Window
    readonly button: HTMLButtonElement
    readonly calls: string[]
    readonly followed: string[]
    palette(): Palette
}

/** A page with the opener of the header, and a palette whose page actions are recorded. */
async function page(lang: Lang = 'en', mode: 'dark' | 'light' = 'dark'): Promise<Page> {
    const window = new Window({ url: `https://developassion.be${lang === 'fr' ? '/fr/a-propos/' : '/about/'}` })
    windows.push(window)
    const document = window.document as unknown as Document
    document.documentElement.lang = lang
    document.documentElement.dataset['theme'] = mode
    document.body.innerHTML = `
        <header>
            <button type="button" data-palette-open aria-label="Search">
                <span class="kbd" data-shortcut-apple="⌘ K">Ctrl K</span>
            </button>
            <input type="email" data-field>
        </header>`
    const button = document.querySelector<HTMLButtonElement>('[data-palette-open]')!
    const calls: string[] = []
    const followed: string[] = []
    // The links are followed by the browser: the test records them instead.
    document.addEventListener('click', (event) => {
        const link = (event.target as Element).closest?.('a[href]')
        if (link === null || link === undefined || event.defaultPrevented) return
        event.preventDefault()
        followed.push(link.getAttribute('href') ?? '')
    })
    const hooks: PageHooks = {
        mode: () => (document.documentElement.dataset['theme'] === 'light' ? 'light' : 'dark'),
        otherLanguage: () => (lang === 'en' ? '/fr/a-propos/' : '/about/'),
        switchMode: () => calls.push('mode'),
        switchTheme: () => calls.push('theme'),
        openInNewTab: (href) => calls.push(`tab ${href}`)
    }
    let made: Palette | undefined
    startPaletteLoader(document, async () => (doc) => {
        made = createPalette(doc, paletteData(lang), hooks)
        return made
    })
    return {
        document,
        window,
        button,
        calls,
        followed,
        palette: () => {
            if (made === undefined) throw new Error('The palette is not loaded')
            return made
        }
    }
}

/** Lets the dynamic import of the loader settle. */
const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0))

function press(target: Element | Document, key: string, init: Record<string, boolean> = {}): KeyboardEvent {
    const view = ('defaultView' in target ? target.defaultView : target.ownerDocument.defaultView)!
    const event = new view.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
    target.dispatchEvent(event)
    return event
}

function type(input: HTMLInputElement, text: string): void {
    input.value = text
    input.dispatchEvent(new (input.ownerDocument.defaultView!.Event)('input', { bubbles: true }))
}

const field = (p: Page): HTMLInputElement => p.document.querySelector<HTMLInputElement>('dialog.palette input')!
const status = (p: Page): string => p.document.querySelector('dialog.palette [role="status"]')?.textContent ?? ''
const selected = (p: Page): HTMLElement | null => {
    const id = field(p).getAttribute('aria-activedescendant')
    return id === null ? null : p.document.getElementById(id)
}
const options = (p: Page): HTMLElement[] => Array.from(p.document.querySelectorAll<HTMLElement>('dialog.palette [role="option"]'))

const facts = (key: string, more: Partial<KeyFacts> = {}): KeyFacts => ({
    key,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    repeat: false,
    isComposing: false,
    defaultPrevented: false,
    inField: false,
    ...more
})

describe('the keys that open the palette', () => {
    test('/ outside a field, Ctrl or Cmd plus K anywhere', () => {
        expect(opensPalette(facts('/'))).toBe(true)
        expect(opensPalette(facts('/', { shiftKey: true }))).toBe(true)
        expect(opensPalette(facts('/', { inField: true }))).toBe(false)
        expect(opensPalette(facts('/', { ctrlKey: true }))).toBe(false)
        expect(opensPalette(facts('k', { ctrlKey: true }))).toBe(true)
        expect(opensPalette(facts('K', { metaKey: true, inField: true }))).toBe(true)
        expect(opensPalette(facts('k', { ctrlKey: true, shiftKey: true }))).toBe(false)
        expect(opensPalette(facts('k'))).toBe(false)
        expect(opensPalette(facts('/', { repeat: true }))).toBe(false)
        expect(opensPalette(facts('/', { isComposing: true }))).toBe(false)
    })

    test('Apple devices read ⌘ K', () => {
        expect(isApple({ platform: 'MacIntel' })).toBe(true)
        expect(isApple({ platform: '', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' })).toBe(true)
        expect(isApple({ platform: 'Win32', userAgent: 'Mozilla/5.0 (Windows NT 10.0)' })).toBe(false)
        expect(isApple({ platform: 'Linux x86_64' })).toBe(false)
    })
})

describe('the palette with the keyboard', () => {
    test('the opener says what it opens and its keys', async () => {
        const p = await page()
        expect(p.button.getAttribute('aria-haspopup')).toBe('dialog')
        expect(p.button.getAttribute('aria-keyshortcuts')).toBe('/ Control+K')
        expect(p.button.querySelector('.kbd')?.textContent).toBe('Ctrl K')
    })

    test('/ opens a modal dialog with a combobox and a grouped listbox, and the focus in the field', async () => {
        const p = await page()
        p.button.focus()
        press(p.button, '/')
        await settle()
        const dialog = p.document.querySelector('dialog.palette') as HTMLDialogElement
        expect(dialog.open).toBe(true)
        expect(dialog.getAttribute('aria-label')).toBe('Search')
        const input = field(p)
        expect(p.document.activeElement).toBe(input)
        expect(input.getAttribute('role')).toBe('combobox')
        expect(input.getAttribute('aria-label')).toBe('Search pages, products and links')
        expect(input.getAttribute('aria-expanded')).toBe('true')
        const list = p.document.getElementById(input.getAttribute('aria-controls')!)!
        expect(list.getAttribute('role')).toBe('listbox')
        const groups = list.querySelectorAll('[role="group"]')
        expect(groups.length).toBeGreaterThan(5)
        for (const group of groups) {
            expect(p.document.getElementById(group.getAttribute('aria-labelledby')!)?.textContent).not.toBe('')
        }
        // The first row is selected; a row is a link with its text as text.
        expect(selected(p)?.textContent).toBe('Home')
        expect(selected(p)?.getAttribute('href')).toBe('/')
        expect(selected(p)?.tabIndex).toBe(-1)
        expect(status(p)).toBe(`${String(options(p).length)} results`)
    })

    test('/ in a field types a slash; Ctrl+K in a field opens', async () => {
        const p = await page()
        const email = p.document.querySelector<HTMLInputElement>('[data-field]')!
        email.focus()
        expect(press(email, '/').defaultPrevented).toBe(false)
        await settle()
        expect(p.document.querySelector('dialog.palette')).toBeNull()
        press(email, 'k', { ctrlKey: true })
        await settle()
        expect(p.palette().dialog.open).toBe(true)
    })

    test('typing filters, the arrows, Home and End move, and the status counts', async () => {
        const p = await page('fr')
        p.button.click()
        await settle()
        const input = field(p)
        type(input, 'a propos')
        expect(selected(p)?.textContent).toBe('À propos')
        expect(status(p)).toMatch(/^\d+ résultats?$/u)
        type(input, 'mentions legales')
        expect(options(p).map((option) => option.textContent)).toEqual(['Mentions légales'])
        expect(status(p)).toBe('1 résultat')
        type(input, 'obsidian')
        const all = options(p)
        expect(all.length).toBeGreaterThan(3)
        expect(selected(p)).toBe(all[0]!)
        press(input, 'ArrowDown')
        expect(selected(p)).toBe(all[1]!)
        expect(all[1]!.getAttribute('aria-selected')).toBe('true')
        expect(all[0]!.getAttribute('aria-selected')).toBe('false')
        press(input, 'End')
        expect(selected(p)).toBe(all.at(-1)!)
        press(input, 'ArrowDown')
        expect(selected(p)).toBe(all[0]!)
        press(input, 'ArrowUp')
        expect(selected(p)).toBe(all.at(-1)!)
        press(input, 'Home')
        expect(selected(p)).toBe(all[0]!)
        press(input, 'PageDown')
        expect(selected(p)).toBe(all[Math.min(10, all.length - 1)]!)
    })

    test('a query with no match says so in the language of the page', async () => {
        const p = await page('fr')
        press(p.document.body, 'k', { metaKey: true })
        await settle()
        type(field(p), 'zzzzqx')
        expect(options(p)).toEqual([])
        expect(status(p)).toBe('Aucun résultat. Essayez un autre mot.')
        expect(field(p).getAttribute('aria-expanded')).toBe('false')
        expect(field(p).hasAttribute('aria-activedescendant')).toBe(false)
    })

    test('Enter opens the selected link; Ctrl+Enter opens it in a new tab', async () => {
        const p = await page()
        p.button.click()
        await settle()
        type(field(p), 'work feature')
        expect(selected(p)?.textContent).toBe('Feature me')
        press(field(p), 'Enter', { ctrlKey: true })
        expect(p.calls).toEqual(['tab https://developassion.be/work-with-me/#feature-me'])
        expect(p.palette().dialog.open).toBe(true)
        press(field(p), 'Enter')
        expect(p.followed).toEqual(['/work-with-me/#feature-me'])
        expect(p.palette().dialog.open).toBe(false)
    })

    test('the language entry leads to the same page in the other language', async () => {
        const p = await page()
        p.button.click()
        await settle()
        type(field(p), 'français')
        expect(selected(p)?.getAttribute('href')).toBe('/fr/a-propos/')
        expect(selected(p)?.querySelector('.palette-name')?.getAttribute('lang')).toBe('fr')
    })

    test('the mode and the theme are buttons that run the controls of the page', async () => {
        const p = await page('en', 'dark')
        p.button.click()
        await settle()
        type(field(p), 'switch mode')
        expect(options(p).map((option) => option.textContent)).toEqual(['Switch to light mode'])
        expect(selected(p)?.tagName).toBe('BUTTON')
        press(field(p), 'Enter')
        expect(p.calls).toEqual(['mode'])
        expect(p.palette().dialog.open).toBe(false)
        p.document.documentElement.dataset['theme'] = 'light'
        p.button.click()
        type(field(p), 'switch mode')
        expect(options(p).map((option) => option.textContent)).toEqual(['Switch to dark mode'])
        type(field(p), 'aurora signal')
        expect(selected(p)?.textContent).toBe('Switch the themeAurora or Signal')
        press(field(p), 'Enter')
        expect(p.calls).toEqual(['mode', 'theme'])
    })

    test('Escape clears the text first, then closes, and the focus goes back to the opener', async () => {
        const p = await page()
        p.button.focus()
        p.button.click()
        await settle()
        type(field(p), 'books')
        press(field(p), 'Escape')
        expect(field(p).value).toBe('')
        expect(p.palette().dialog.open).toBe(true)
        expect(status(p)).toBe(`${String(options(p).length)} results`)
        press(field(p), 'Escape')
        expect(p.palette().dialog.open).toBe(false)
        expect(p.document.activeElement).toBe(p.button)
        // A new opening starts empty.
        press(p.document.body, '/')
        expect(p.palette().dialog.open).toBe(true)
        expect(field(p).value).toBe('')
    })

    test('Tab keeps the focus in the field', async () => {
        const p = await page()
        p.button.click()
        await settle()
        expect(press(field(p), 'Tab').defaultPrevented).toBe(true)
        expect(p.document.activeElement).toBe(field(p))
    })

    test('the text of an entry goes in as text, never as HTML', async () => {
        const window = new Window({ url: 'https://developassion.be/' })
        windows.push(window)
        const document = window.document as unknown as Document
        const data = paletteData('en')
        const hostile = { ...data, entries: [{ id: 'x', group: 'pages' as const, name: '<img src=x onerror=alert(1)>', hint: '<b>bold</b>', href: '/' }] }
        const palette = createPalette(document, hostile, pageHooks(document, 'fr'))
        palette.open(null, '')
        expect(document.querySelector('dialog.palette img')).toBeNull()
        expect(document.querySelector('dialog.palette b')).toBeNull()
        expect(document.querySelector('.palette-name')?.textContent).toBe('<img src=x onerror=alert(1)>')
    })

    test('the page hooks click the mode button and change the theme select of the header', () => {
        const window = new Window({ url: 'https://developassion.be/' })
        windows.push(window)
        const document = window.document as unknown as Document
        document.body.innerHTML = `
            <button data-mode-switch></button>
            <select data-design-switch><option value="aurora">Aurora</option><option value="signal">Signal</option></select>
            <a href="/fr/a-propos/" hreflang="fr" lang="fr">FR</a>`
        const seen: string[] = []
        document.querySelector('[data-mode-switch]')!.addEventListener('click', () => seen.push('mode'))
        const select = document.querySelector<HTMLSelectElement>('[data-design-switch]')!
        select.addEventListener('change', () => seen.push(select.value))
        const hooks = pageHooks(document, 'fr')
        hooks.switchMode()
        hooks.switchTheme()
        hooks.switchTheme()
        expect(seen).toEqual(['mode', 'signal', 'aurora'])
        expect(hooks.otherLanguage()).toBe('/fr/a-propos/')
    })
})
