// Every page dictionary, by name: the data check and the tests compare the
// keys of each language.

import type { Lang } from '../i18n/lang.ts'
import { ABOUT_COPY } from './about.ts'
import { AGENTS_COPY } from './agents.ts'
import { ACCESSIBILITY_COPY } from './accessibility.ts'
import { CONTACT_COPY } from './contact.ts'
import { HOME_COPY } from './home.ts'
import { LEGAL_COPY } from './legal.ts'
import { MEDIA_KIT_COPY } from './media-kit.ts'
import { NOT_FOUND_COPY } from './not-found.ts'
import { PAGES_COPY } from './pages.ts'
import { PRIVACY_COPY } from './privacy.ts'
import { SERVICES_COPY } from './services.ts'
import { SUPPORT_COPY } from './support.ts'
import { TERMS_COPY } from './terms.ts'
import { TESTIMONIALS_COPY } from './testimonials.ts'
import { WHAT_I_MAKE_COPY } from './what-i-make.ts'
import { WORK_WITH_ME_COPY } from './work-with-me.ts'

export const COPY: Readonly<Record<string, Readonly<Record<Lang, unknown>>>> = {
    pages: PAGES_COPY,
    home: HOME_COPY,
    'not-found': NOT_FOUND_COPY,
    'what-i-make': WHAT_I_MAKE_COPY,
    about: ABOUT_COPY,
    'media-kit': MEDIA_KIT_COPY,
    legal: LEGAL_COPY,
    privacy: PRIVACY_COPY,
    accessibility: ACCESSIBILITY_COPY,
    terms: TERMS_COPY,
    'work-with-me': WORK_WITH_ME_COPY,
    services: SERVICES_COPY,
    contact: CONTACT_COPY,
    support: SUPPORT_COPY,
    testimonials: TESTIMONIALS_COPY,
    agents: AGENTS_COPY
}
