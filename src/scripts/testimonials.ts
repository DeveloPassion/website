// The home page: a random testimonial in each slot (`src/lib/shuffle-quotes.ts`).

import { startQuotes } from '../lib/shuffle-quotes.ts'

for (const block of document.querySelectorAll<HTMLElement>('section[data-quotes]')) {
    startQuotes(block)
}
