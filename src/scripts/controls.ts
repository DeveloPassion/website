// The controls of the header: the mode button, the theme select and the
// phone menu. Labels come from data attributes that the layout fills from the
// dictionary (`data-to-light`, `data-to-dark`), so this script holds no text.

import { DEFAULT_DESIGN, DESIGN_KEY, MODE_KEY, MODE_PARAMETER, showDesign, showMode } from '../lib/theme.ts'

const root = document.documentElement

function store(key: string, value: string): void {
    try {
        localStorage.setItem(key, value)
    } catch {
        // Storage can be off: the choice then lasts for this page only.
    }
}

function stored(key: string): string | null {
    try {
        return localStorage.getItem(key)
    } catch {
        return null
    }
}

// Mode
const modeButtons = document.querySelectorAll<HTMLButtonElement>('[data-mode-switch]')
const currentMode = (): 'dark' | 'light' => (root.dataset['theme'] === 'light' ? 'light' : 'dark')
const markMode = (): void => {
    for (const button of modeButtons) {
        const label = currentMode() === 'dark' ? button.dataset['toLight'] : button.dataset['toDark']
        if (label !== undefined) {
            button.setAttribute('aria-label', label)
            button.title = label
        }
    }
}
const chooseMode = (mode: 'dark' | 'light'): void => {
    showMode(mode, document)
    store(MODE_KEY, mode)
    markMode()
}
markMode()
for (const button of modeButtons) {
    button.addEventListener('click', () => {
        chooseMode(currentMode() === 'dark' ? 'light' : 'dark')
    })
}
// Without a stored choice and without `?mode=`, the page follows a change of the mode of the system.
const askedMode = new URLSearchParams(location.search).get(MODE_PARAMETER)
matchMedia('(prefers-color-scheme: light)').addEventListener('change', (event) => {
    if (stored(MODE_KEY) === null && askedMode !== 'dark' && askedMode !== 'light') {
        showMode(event.matches ? 'light' : 'dark', document)
        markMode()
    }
})

// Theme
const selects = document.querySelectorAll<HTMLSelectElement>('[data-design-switch]')
const markDesign = (design: string): void => {
    for (const select of selects) select.value = design
}
markDesign(root.dataset['design'] ?? DEFAULT_DESIGN)
for (const select of selects) {
    select.addEventListener('change', () => {
        showDesign(select.value, document)
        store(DESIGN_KEY, select.value)
        markDesign(select.value)
    })
}

// Header on two lines: when its content does not fit (the text spacing of a
// reader), its row grows. The anchor offset of the page (`scroll-padding-top`)
// and the sticky asides follow its height through `--header-block-size`. In
// one line, the property is not set and the stylesheets use 4rem.
const headerRow = document.querySelector<HTMLElement>('.site-header .header-row')
if (headerRow !== null) {
    new ResizeObserver(() => {
        const oneLine = Number.parseFloat(getComputedStyle(headerRow).minHeight)
        if (headerRow.offsetHeight > oneLine + 1) root.style.setProperty('--header-block-size', `${String(headerRow.offsetHeight)}px`)
        else root.style.removeProperty('--header-block-size')
    }).observe(headerRow)
}

// Phone menu: below 76rem. It closes with Escape, and when the window grows
// past the breakpoint, where the navigation shows in the header row.
const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-button]')
const panel = document.querySelector<HTMLElement>('[data-menu-panel]')
if (menuButton !== null && panel !== null) {
    const isOpen = (): boolean => panel.dataset['open'] !== undefined
    const setMenu = (open: boolean): void => {
        if (open) panel.dataset['open'] = ''
        else delete panel.dataset['open']
        menuButton.setAttribute('aria-expanded', String(open))
    }
    menuButton.addEventListener('click', () => {
        setMenu(!isOpen())
    })
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && isOpen()) {
            setMenu(false)
            menuButton.focus()
        }
    })
    matchMedia('(min-width: 76rem)').addEventListener('change', (event) => {
        if (event.matches) setMenu(false)
    })
}
