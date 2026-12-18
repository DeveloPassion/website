// The loader of the command palette (`src/palette/loader.ts`): the palette
// itself loads at its first opening.

import { startPaletteLoader } from '../palette/loader.ts'

startPaletteLoader(document)
