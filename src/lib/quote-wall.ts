// The motion of the testimonials page. Nothing here is needed to read the
// page: the quotes are in the markup and fully visible with no script.
//
// - `startReveal`: the cards rise and fade in as they enter the view. The
//   cards in or above the view when the script starts are marked at once, and
//   only then does the page get `data-reveal-ready` (which is what hides the
//   cards that are not in yet), so no card ever blinks out. The change is an
//   opacity and a transform: nothing moves the layout.
// - `startStrip`: the slow drift of the featured quotes. The strip is a
//   decoration for the eye (`aria-hidden`: the same quotes are in the groups
//   below), so its copies are no problem for a screen reader. The button
//   pauses it (WCAG 2.2.2) and stores the choice as the network of the home
//   page does (`src/background/pause.ts`).
//
// When the reader asks for less motion, none of it starts.

import { initialState, labelOf, readChoice, storeChoice, toggled, type PauseLabels } from '../background/pause.ts'

/** What the scripts need from the window: a media query and an observer. */
export interface Environment {
    reducedMotion: () => boolean
    observer: ((callback: (visible: Element[]) => void) => { observe: (el: Element) => void; disconnect: () => void }) | null
    storage: () => Pick<Storage, 'getItem' | 'setItem'>
}

export function browserEnvironment(): Environment {
    return {
        reducedMotion: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
        observer:
            typeof IntersectionObserver === 'undefined'
                ? null
                : (callback) =>
                      new IntersectionObserver(
                          (entries) => {
                              callback(entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target))
                          },
                          { rootMargin: '0px 0px -8% 0px' }
                      ),
        storage: () => localStorage
    }
}

/** True when the card is in the view or above it (already scrolled past). */
function reached(card: Element, height: number): boolean {
    return card.getBoundingClientRect().top < height
}

/** Starts the entrance of the cards of a wall. Returns true when it started. */
export function startReveal(wall: HTMLElement, environment: Environment, height: number): boolean {
    if (environment.reducedMotion() || environment.observer === null) return false
    const cards = [...wall.querySelectorAll<HTMLElement>('[data-reveal]')]
    const waiting = cards.filter((card) => !reached(card, height))
    for (const card of cards) if (!waiting.includes(card)) card.setAttribute('data-in', '')
    wall.setAttribute('data-reveal-ready', '')
    const observer = environment.observer((visible) => {
        for (const card of visible) card.setAttribute('data-in', '')
    })
    for (const card of waiting) observer.observe(card)
    return true
}

/** Starts the drift of a strip and its pause button. Returns true when it started. */
export function startStrip(
    root: HTMLElement,
    track: HTMLElement,
    button: HTMLButtonElement,
    environment: Environment,
    labels: PauseLabels
): boolean {
    const items = [...track.children]
    if (environment.reducedMotion() || items.length === 0) return false
    const width = root.getBoundingClientRect().width
    const itemWidth = (items[0] as HTMLElement).getBoundingClientRect().width || 1
    // One set is at least as wide as the strip; a second set follows it, and the
    // drift moves by exactly one set (half of the track).
    const repeats = Math.max(1, Math.ceil(width / (itemWidth * items.length)))
    for (let turn = 1; turn < repeats; turn += 1) for (const item of items) track.append(item.cloneNode(true))
    for (const item of [...track.children]) track.append(item.cloneNode(true))
    let state = initialState(readChoice(environment.storage))
    const mark = (): void => {
        const label = labelOf(state, labels)
        button.setAttribute('aria-label', label)
        button.title = label
        if (state === 'paused') {
            button.setAttribute('data-paused', '')
            root.setAttribute('data-paused', '')
        } else {
            button.removeAttribute('data-paused')
            root.removeAttribute('data-paused')
        }
    }
    mark()
    button.addEventListener('click', () => {
        state = toggled(state)
        storeChoice(environment.storage, state)
        mark()
    })
    root.setAttribute('data-ready', '')
    return true
}
