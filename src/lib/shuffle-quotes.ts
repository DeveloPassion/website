// The testimonials block of the home page. The page holds, for each slot, a
// group of featured quotes, and shows the first of each (`data-off` on the
// others), so that it reads the same with no script and in the Markdown form.
// `startQuotes` shows a random quote in each slot, and a button shows other
// ones. A slot is as tall as its tallest quote (the quotes of a slot share one
// grid cell), so a change never moves the page. The fade is a CSS transition:
// the rule of the reduced motion switches it off.

/** Shows a random quote in a slot, other than the one shown when the slot has several. Returns its index. */
export function pickQuote(slot: HTMLElement, current: number, random: () => number): number {
    const quotes = [...slot.querySelectorAll<HTMLElement>('[data-quote]')]
    if (quotes.length === 0) return 0
    let next = current
    if (quotes.length > 1) {
        next = Math.min(Math.floor(random() * (quotes.length - 1)), quotes.length - 2)
        if (next >= current) next += 1
    }
    quotes.forEach((quote, index) => {
        if (index === next) quote.removeAttribute('data-off')
        else quote.setAttribute('data-off', '')
    })
    return next
}

/** Starts the block: a random quote in each slot now, and again at each click of the button. */
export function startQuotes(block: ParentNode, random: () => number = Math.random): void {
    const slots = [...block.querySelectorAll<HTMLElement>('[data-slot]')]
    const button = block.querySelector<HTMLButtonElement>('[data-shuffle]')
    const shown = new Map<HTMLElement, number>()
    const shuffle = (): void => {
        for (const slot of slots) shown.set(slot, pickQuote(slot, shown.get(slot) ?? 0, random))
    }
    shuffle()
    if (button !== null) {
        button.hidden = false
        button.addEventListener('click', shuffle)
    }
}
