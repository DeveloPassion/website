// Every page dictionary, by name: the data check and the tests compare the
// keys of each language.

import type { Lang } from '../i18n/lang.ts'
import { HOME_COPY } from './home.ts'
import { NOT_FOUND_COPY } from './not-found.ts'
import { PAGES_COPY } from './pages.ts'

export const COPY: Readonly<Record<string, Readonly<Record<Lang, unknown>>>> = {
    pages: PAGES_COPY,
    home: HOME_COPY,
    'not-found': NOT_FOUND_COPY
}
