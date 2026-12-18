// The entries of the command palette as a module for the browser:
// `virtual:palette-data/en` and `virtual:palette-data/fr` hold the data of
// one language (`paletteData()` of `src/palette/entries.ts`) as plain values.
// The build makes each one a file of its own, with a hash in its name, that
// the palette loads at its first opening: no data file, no script in the page.
//
// The dev server reads the data files when it starts: restart it after a
// change of a data file.

import type { Plugin } from 'vite'
import { LANGS, type Lang } from '../i18n/lang.ts'
import { paletteData } from '../palette/entries.ts'

const PREFIX = 'virtual:palette-data/'

export function paletteDataModules(): Plugin {
    return {
        name: 'developassion:palette-data',
        resolveId(id) {
            return id.startsWith(PREFIX) ? `\0${id}` : undefined
        },
        load(id) {
            if (!id.startsWith(`\0${PREFIX}`)) return undefined
            const lang = id.slice(PREFIX.length + 1)
            if (!(LANGS as readonly string[]).includes(lang)) {
                throw new Error(`No palette data for the language "${lang}"`)
            }
            return `export default ${JSON.stringify(paletteData(lang as Lang))}\n`
        }
    }
}
