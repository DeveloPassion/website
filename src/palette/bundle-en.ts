// The palette with the entries of the English pages: what the loader imports at the
// first opening on such a page. The entries come from the build (see
// `src/integrations/palette-data.ts`).

import data from 'virtual:palette-data/en'
import { createPalette, pageHooks, type Palette } from './palette.ts'

export function makePalette(document: Document): Palette {
    return createPalette(document, data, pageHooks(document, 'fr'))
}
