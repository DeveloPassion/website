// The command palette: one native dialog, opened as modal, with a field and a
// list of results. Behaviour and accessibility follow the palette of the notes
// website (see ORIGIN.md); the list, the match and the labels are this site's.
//
// The field is a combobox and the list a listbox with one group for each
// group of entries: the focus stays in the field, and the selected row is its
// active descendant. The arrows move the selection (and wrap), Home and End go
// to the first and the last row, Page Up and Page Down move by ten. Enter
// opens the selected row (Ctrl or Cmd with Enter: a link in a new tab). A row
// with a target is a real link (`a href`): a click, a middle click and "open
// in a new tab" work as on any link. The mode and the theme are buttons.
// Escape clears the query, then closes; the dialog gives the focus back to the
// element that opened it. A click on the backdrop closes it. A live status
// says the number of results, or that nothing matches. Every text of an entry
// goes into the page as text, never as HTML.

import { LOCALE } from '../i18n/lang.ts'
import type { PaletteData, PaletteEntry } from './entries.ts'
import { matchEntries, prepare } from './match.ts'

/** What the loader needs of the palette. */
export interface PaletteHandle {
    /** Opens the palette with the focus in its field; `opener` gets the focus back at the end. */
    open(opener: HTMLElement | null, typed: string): void
}

export interface Palette extends PaletteHandle {
    close(): void
    readonly dialog: HTMLDialogElement
}

/** What the palette does on the page. The tests give their own. */
export interface PageHooks {
    /** The current mode of the page. */
    mode(): 'dark' | 'light'
    /** The same page in the other language: the link of the language switcher. */
    otherLanguage(): string | undefined
    switchMode(): void
    switchTheme(): void
    openInNewTab(href: string): void
}

/** How far Page Up and Page Down move the selection. */
const PAGE_STEP = 10

/** The hooks of a real page: the palette runs the controls of the header, so that one script owns each choice. */
export function pageHooks(document: Document, otherLang: string): PageHooks {
    return {
        mode: () => (document.documentElement.dataset['theme'] === 'light' ? 'light' : 'dark'),
        otherLanguage: () =>
            document.querySelector<HTMLAnchorElement>(`a[hreflang="${otherLang}"]`)?.getAttribute('href') ??
            undefined,
        // The mode button of the header: its click stores the choice and updates its label.
        switchMode: () => {
            document.querySelector<HTMLElement>('[data-mode-switch]')?.click()
        },
        // The theme select of the header: its change stores the choice and updates every select.
        switchTheme: () => {
            const select = document.querySelector<HTMLSelectElement>('select[data-design-switch]')
            if (select === null || select.options.length === 0) return
            const names = Array.from(select.options, (option) => option.value)
            select.value = names[(names.indexOf(select.value) + 1) % names.length] ?? select.value
            const view = document.defaultView
            if (view !== null) select.dispatchEvent(new view.Event('change', { bubbles: true }))
        },
        openInNewTab: (href) => {
            document.defaultView?.open(href, '_blank', 'noopener')
        }
    }
}

/** An id that no element of the page has. */
function freeId(document: Document, base: string): string {
    let id = base
    for (let number = 2; document.getElementById(id) !== null; number += 1) {
        id = `${base}-${String(number)}`
    }
    return id
}

function element<K extends keyof HTMLElementTagNameMap>(
    document: Document,
    tag: K,
    className: string,
    text?: string
): HTMLElementTagNameMap[K] {
    const made = document.createElement(tag)
    made.className = className
    if (text !== undefined) made.textContent = text
    return made
}

function closestOption(target: EventTarget | null): HTMLElement | null {
    return target !== null && 'closest' in target
        ? (target as Element).closest<HTMLElement>('[role="option"]')
        : null
}

/** Makes the palette of a page. Nothing shows until the first opening. */
export function createPalette(document: Document, data: PaletteData, hooks: PageHooks): Palette {
    const { labels } = data
    const groupLabels = new Map(data.groups.map((group) => [group.id as string, group.label]))
    const groupLabel = (id: string): string => groupLabels.get(id) ?? ''
    const plural = new Intl.PluralRules(LOCALE[labels.lang])
    const numbers = new Intl.NumberFormat(LOCALE[labels.lang])

    const dialog = element(document, 'dialog', 'palette')
    dialog.setAttribute('aria-label', labels.label)
    dialog.setAttribute('data-palette', '')
    const input = element(document, 'input', 'palette-field')
    const listId = freeId(document, 'palette-list')
    for (const [name, value] of Object.entries({
        'type': 'text',
        'role': 'combobox',
        'aria-label': labels.input,
        'placeholder': labels.input,
        'aria-autocomplete': 'list',
        'aria-controls': listId,
        'aria-expanded': 'false',
        'autocomplete': 'off',
        'autocapitalize': 'off',
        'spellcheck': 'false',
        'enterkeyhint': 'go'
    })) {
        input.setAttribute(name, value)
    }
    const list = element(document, 'div', 'palette-list')
    list.id = listId
    list.setAttribute('role', 'listbox')
    list.setAttribute('aria-label', labels.list)
    const foot = element(document, 'div', 'palette-foot')
    const status = element(document, 'span', 'palette-status')
    status.setAttribute('role', 'status')
    status.setAttribute('aria-live', 'polite')
    foot.append(status)
    for (const [key, text] of [
        [labels.keys.moveKey, labels.keys.move],
        [labels.keys.openKey, labels.keys.open],
        [labels.keys.closeKey, labels.keys.close]
    ] as const) {
        const hint = element(document, 'span', 'palette-key')
        hint.append(element(document, 'span', 'kbd', key), document.createTextNode(` ${text}`))
        foot.append(hint)
    }
    dialog.append(input, list, foot)
    const idBase = freeId(document, 'palette-option')

    let opener: HTMLElement | null = null
    /** The entries of this opening: the mode entry that applies, the language link of this page. */
    let entries: PaletteEntry[] = []
    let prepared = prepare(entries, groupLabel)
    let rows: PaletteEntry[] = []
    let options: HTMLElement[] = []
    let active = 0

    const entriesNow = (): PaletteEntry[] => {
        const mode = hooks.mode()
        const other = hooks.otherLanguage()
        const kept: PaletteEntry[] = []
        for (const entry of data.entries) {
            if (entry.action === 'mode-light' && mode === 'light') continue
            if (entry.action === 'mode-dark' && mode === 'dark') continue
            kept.push(entry.action === 'language' && other !== undefined ? { ...entry, href: other } : entry)
        }
        return kept
    }

    const optionOf = (entry: PaletteEntry, index: number): HTMLElement => {
        const option =
            entry.href === undefined
                ? Object.assign(element(document, 'button', 'palette-item'), { type: 'button' })
                : Object.assign(element(document, 'a', 'palette-item'), { href: entry.href })
        option.id = `${idBase}-${String(index)}`
        option.setAttribute('role', 'option')
        option.setAttribute('aria-selected', 'false')
        option.tabIndex = -1
        option.dataset['index'] = String(index)
        option.dataset['entry'] = entry.id
        const name = element(document, 'span', 'palette-name', entry.name)
        if (entry.nameLang !== undefined) name.lang = entry.nameLang
        option.append(name)
        if (entry.hint !== undefined) {
            const hint = element(document, 'small', 'palette-hint', entry.hint)
            if (entry.hintLang !== undefined) hint.lang = entry.hintLang
            option.append(hint)
        }
        return option
    }

    const select = (index: number): void => {
        options[active]?.setAttribute('aria-selected', 'false')
        active = index
        const chosen = options[index]
        if (chosen === undefined) {
            input.removeAttribute('aria-activedescendant')
            return
        }
        chosen.setAttribute('aria-selected', 'true')
        input.setAttribute('aria-activedescendant', chosen.id)
        chosen.scrollIntoView?.({ block: 'nearest' })
    }

    const say = (text: string): void => {
        // The live region speaks at each write: only a new text is written.
        if (status.textContent !== text) status.textContent = text
    }

    const draw = (): void => {
        rows = matchEntries(prepared, input.value)
        options = []
        const sections: HTMLElement[] = []
        let current: { group: string; box: HTMLElement } | undefined
        rows.forEach((entry, index) => {
            if (current?.group !== entry.group) {
                const box = element(document, 'div', 'palette-section')
                box.setAttribute('role', 'group')
                const label = element(document, 'div', 'palette-group', groupLabel(entry.group))
                label.id = `${idBase}-group-${String(sections.length)}`
                label.setAttribute('role', 'presentation')
                box.setAttribute('aria-labelledby', label.id)
                box.append(label)
                sections.push(box)
                current = { group: entry.group, box }
            }
            const option = optionOf(entry, index)
            options.push(option)
            current.box.append(option)
        })
        list.replaceChildren(...sections)
        list.scrollTop = 0
        input.setAttribute('aria-expanded', String(rows.length > 0))
        active = 0
        select(0)
        const count = rows.length
        say(
            count === 0
                ? labels.empty
                : `${numbers.format(count)} ${plural.select(count) === 'one' ? labels.result : labels.results}`
        )
    }

    /** Runs a row. A link with no modifier lets the browser follow it; the palette closes. */
    const run = (index: number, newTab: boolean): void => {
        const entry = rows[index]
        const option = options[index]
        if (entry === undefined || option === undefined) return
        if (entry.href !== undefined) {
            if (newTab) {
                hooks.openInNewTab((option as HTMLAnchorElement).href)
                return
            }
            option.click()
            return
        }
        palette.close()
        if (entry.action === 'mode-light' || entry.action === 'mode-dark') hooks.switchMode()
        else if (entry.action === 'theme') hooks.switchTheme()
    }

    input.addEventListener('input', draw)

    // A row under a moving mouse is the selected row. Not a finger: a touch
    // scroll of the list must not move the selection.
    list.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return
        const index = Number(closestOption(event.target)?.dataset['index'] ?? -1)
        if (index >= 0 && index !== active) select(index)
    })
    // A press on a row keeps the focus in the field.
    list.addEventListener('mousedown', (event) => {
        event.preventDefault()
    })
    list.addEventListener('click', (event) => {
        const option = closestOption(event.target)
        const index = Number(option?.dataset['index'] ?? -1)
        const entry = rows[index]
        if (option === null || entry === undefined) return
        if (entry.href === undefined) {
            run(index, false)
            return
        }
        // A click with a modifier opens a new tab or window: the palette stays.
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        // A link to a part of this page: the focus goes with the reader, not back to the opener.
        const target = new URL((option as HTMLAnchorElement).href, document.baseURI)
        const here = new URL(document.URL)
        if (target.hash !== '' && target.origin === here.origin && target.pathname === here.pathname) {
            opener = null
        }
        palette.close()
    })

    // A click on the backdrop closes the palette. A press that starts in the
    // dialog (a selection of the field) and ends on the backdrop closes nothing.
    let pressedBackdrop = false
    dialog.addEventListener('pointerdown', (event) => {
        pressedBackdrop = event.target === dialog
    })
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog && pressedBackdrop) palette.close()
        pressedBackdrop = false
    })

    dialog.addEventListener('keydown', (event) => {
        // A key of a composition (an input method) belongs to the field.
        if (event.isComposing) return
        const last = rows.length - 1
        const move = (index: number): void => {
            event.preventDefault()
            if (rows.length > 0) select(index)
        }
        switch (event.key) {
            case 'ArrowDown':
                move(active >= last ? 0 : active + 1)
                return
            case 'ArrowUp':
                move(active <= 0 ? last : active - 1)
                return
            case 'Home':
                move(0)
                return
            case 'End':
                move(last)
                return
            case 'PageDown':
                move(Math.min(active + PAGE_STEP, last))
                return
            case 'PageUp':
                move(Math.max(active - PAGE_STEP, 0))
                return
            case 'Enter':
                if (event.target !== input) return
                event.preventDefault()
                run(active, event.ctrlKey || event.metaKey)
                return
            case 'Escape':
                event.preventDefault()
                if (input.value !== '') {
                    input.value = ''
                    draw()
                } else {
                    palette.close()
                }
                return
            case 'Tab':
                // The rows are not in the tab order: the focus stays in the field.
                event.preventDefault()
                input.focus()
                return
        }
    })

    // The end of an opening: the focus goes back to the opener. The browser
    // can close the dialog itself (the back gesture of a phone): the close
    // event ends that closing too.
    const ended = (): void => {
        if (dialog.open) return
        const back = opener
        opener = null
        if (back?.isConnected === true) back.focus()
    }
    dialog.addEventListener('close', ended)

    const palette: Palette = {
        dialog,
        open(from, typed) {
            if (!dialog.open) {
                opener = from
                entries = entriesNow()
                prepared = prepare(entries, groupLabel)
                if (!dialog.isConnected) document.body.append(dialog)
                input.value = typed
                dialog.showModal()
                draw()
            }
            input.focus()
            input.setSelectionRange(input.value.length, input.value.length)
        },
        close() {
            if (!dialog.open) return
            dialog.close()
            ended()
        }
    }
    return palette
}
