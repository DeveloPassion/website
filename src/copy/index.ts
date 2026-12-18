// Every page dictionary, by name: the data check and the tests compare the
// keys of each language.

import type { Lang } from '../i18n/lang.ts'
import { CONTACT_COPY } from './contact.ts'
import { HOME_COPY } from './home.ts'
import { NOT_FOUND_COPY } from './not-found.ts'
import { PAGES_COPY } from './pages.ts'
import { SERVICES_COPY } from './services.ts'
import { SUPPORT_COPY } from './support.ts'
import { WORK_WITH_ME_COPY } from './work-with-me.ts'

export const COPY: Readonly<Record<string, Readonly<Record<Lang, unknown>>>> = {
    pages: PAGES_COPY,
    home: HOME_COPY,
    'not-found': NOT_FOUND_COPY,
    'work-with-me': WORK_WITH_ME_COPY,
    services: SERVICES_COPY,
    contact: CONTACT_COPY,
    support: SUPPORT_COPY
}
