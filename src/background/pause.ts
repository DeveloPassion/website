// The pause of the network behind the hero (WCAG 2.2.2, Pause, Stop, Hide):
// the state of its button, the stored choice and the label of each state. The
// layer script (`network-layer.ts`) reads it; this module touches no page.
//
// The choice is stored as the mode and the theme are (`src/lib/theme.ts`):
// one plain key, the state as its value, and a storage that can fail. Without
// storage the button still works for the page. When the reader asks for less
// motion, the layer shows one still frame and the button does not show:
// nothing moves, so there is nothing to pause.

/** The key of the stored choice: `paused` or `running`. */
export const ANIMATION_KEY = 'animation'

export type AnimationState = 'running' | 'paused'

/** The labels of the button: each names what a click does. */
export interface PauseLabels {
    pause: string
    play: string
}

/** The part of the storage that the pause uses. */
export type PauseStorage = Pick<Storage, 'getItem' | 'setItem'>

/** The state at the load of a page: paused when the reader paused it before. */
export function initialState(stored: string | null): AnimationState {
    return stored === 'paused' ? 'paused' : 'running'
}

/** The state after a click. */
export function toggled(state: AnimationState): AnimationState {
    return state === 'paused' ? 'running' : 'paused'
}

/** The label of the button in a state: what a click will do. */
export function labelOf(state: AnimationState, labels: PauseLabels): string {
    return state === 'paused' ? labels.play : labels.pause
}

/** The button shows only when the animation can move: not when the reader asks for less motion. */
export function buttonShown(reducedMotion: boolean): boolean {
    return !reducedMotion
}

/** The stored choice, or null when there is none or the storage fails. */
export function readChoice(storage: () => PauseStorage): string | null {
    try {
        return storage().getItem(ANIMATION_KEY)
    } catch {
        return null
    }
}

/** Stores the choice; when the storage fails, the choice lasts for this page only. */
export function storeChoice(storage: () => PauseStorage, state: AnimationState): void {
    try {
        storage().setItem(ANIMATION_KEY, state)
    } catch {
        // Storage can be off.
    }
}
