// `/llms.txt` (https://llmstxt.org/): the index of the site for language
// models, in English then in French, from the data files: who I am (my
// summary, and my short bio in both languages), the pages with their
// Markdown form, the services that are on with their formats, the families
// of the catalog, the contact and booking links, the official profiles and
// the files for agents. Numbers and lines that are not
// confirmed are not in it (rule 3 of `./sources.ts`).

import { AGENTS_COPY } from '../copy/agents.ts'
import { PAGES_COPY } from '../copy/pages.ts'
import { FAMILIES } from '../data/catalog.ts'
import { CONTACT } from '../data/contact.ts'
import { PROFILE } from '../data/profile.ts'
import { PROFILES } from '../data/profiles.ts'
import { enabledServices, FORMATS } from '../data/services.ts'
import { LANGS, type Lang } from '../i18n/lang.ts'
import { pathOf, ROUTES, sectionHref } from '../i18n/routes.ts'
import { fill, UI } from '../i18n/ui.ts'
import { SITE_NAME } from '../site.ts'
import { link, list, text } from './markdown-text.ts'
import { absolute, API_CATALOG_PATH, markdownPath, MCP_PATH, SERVER_CARD_PATHS, SITEMAP_PATH } from './paths.ts'
import { DEFAULT_SOURCES, type AgentSources } from './sources.ts'

function sections(lang: Lang, sources: AgentSources, origin?: string): string[] {
    const copy = AGENTS_COPY[lang].llms
    const pages = PAGES_COPY[lang]
    const heading = (name: string): string => `## ${name} (${copy.language})`
    const formatsOf = (ids: readonly string[]): string =>
        FORMATS.filter((format) => ids.includes(format.id))
            .map((format) => `${format.name[lang]} (${format.how[lang]})`)
            .join(', ')
    const services = enabledServices(sources.services).map((service) => {
        const formats = service.formats.length === 0 ? '' : ` ${fill(copy.formats, { formats: formatsOf(service.formats) })}`
        return `${link(service.name[lang], absolute(sectionHref(service.id, lang), origin))}: ${text(service.short[lang])}${text(formats)}`
    })
    return [
        heading(copy.sections.pages),
        list(
            ROUTES.map((route) => {
                const meta = pages[route.id]
                return `${link(meta.title, absolute(markdownPath(route[lang]), origin))}: ${text(meta.description)}`
            })
        ),
        heading(copy.sections.services),
        list(services),
        heading(copy.sections.make),
        list(FAMILIES.map((family) => `${link(family.name[lang], absolute(sectionHref(family.id, lang), origin))}: ${text(family.blurb[lang])}`)),
        heading(copy.sections.contact),
        list([
            `${link(copy.email, `mailto:${CONTACT.email}`)}: ${text(CONTACT.email)}`,
            link(fill(copy.book, { minutes: CONTACT.booking.minutes }), CONTACT.booking.href),
            link(UI[lang].nav.contact, absolute(markdownPath(pathOf('contact', lang)), origin))
        ])
    ]
}

/** The text of `/llms.txt` for the site at an origin. */
export function llmsText(sources: AgentSources = DEFAULT_SOURCES, origin?: string): string {
    const en = AGENTS_COPY.en.llms
    const parts = [
        `# ${SITE_NAME}`,
        // The description of the home page, my summary and my short bio in
        // both languages. Every number of the bios is confirmed (2026-12-20),
        // so rule 3 of `./sources.ts` lets them in.
        `> ${text(PAGES_COPY.en.home.description)}`,
        text(PROFILE.summary.en),
        ...LANGS.map((lang) => text(PROFILE.bio.short[lang])),
        text(en.intro),
        text(AGENTS_COPY.fr.llms.intro),
        ...LANGS.flatMap((lang) => sections(lang, sources, origin)),
        `## ${en.sections.profiles}`,
        list(PROFILES.map((profile) => link(profile.name, profile.href))),
        `## ${en.sections.agents}`,
        list([
            `${link('MCP', absolute(MCP_PATH, origin))}: ${text(en.agents.mcp)}`,
            `${link('Server card', absolute(SERVER_CARD_PATHS[0], origin))}: ${text(en.agents.serverCard)}`,
            `${link('API catalog', absolute(API_CATALOG_PATH, origin))}: ${text(en.agents.apiCatalog)}`,
            `${link('Sitemap', absolute(SITEMAP_PATH, origin))}: ${text(en.agents.sitemap)}`
        ])
    ]
    return `${parts.join('\n\n')}\n`
}
