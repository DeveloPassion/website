// The testimonials page: the entrance of the cards and the drift of the
// featured quotes (`src/lib/quote-wall.ts`). Its labels come from the markup.

import { browserEnvironment, startReveal, startStrip } from '../lib/quote-wall.ts'

const environment = browserEnvironment()

for (const wall of document.querySelectorAll<HTMLElement>('[data-wall]')) {
    startReveal(wall, environment, window.innerHeight)
}

for (const band of document.querySelectorAll<HTMLElement>('[data-strip]')) {
    const track = band.querySelector<HTMLElement>('[data-strip-track]')
    const button = band.querySelector<HTMLButtonElement>('[data-strip-pause]')
    if (track !== null && button !== null) {
        startStrip(band, track, button, environment, {
            pause: button.dataset['pauseLabel'] ?? '',
            play: button.dataset['playLabel'] ?? ''
        })
    }
}
