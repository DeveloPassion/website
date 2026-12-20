// The structured data of each page (schema.org, JSON-LD), from the data
// files: the organization, the person, the web site in both languages, the
// page, the services that are on (home and services pages) and a breadcrumb
// on every page but the home page. A `[NEED]` fact and a fact that is not
// confirmed are left out (rules 2 and 3 of `./sources.ts`). The page holds it
// as a data block (`<script type="application/ld+json">`): no code runs, so
// the content security policy needs no exception.

import { PAGES_COPY } from '../copy/pages.ts'
import { OPEN_SOURCE_LINKS } from '../data/catalog.ts'
import { CONTACT } from '../data/contact.ts'
import { LEGAL } from '../data/legal.ts'
import { LOGOS, mediaKitHref, PHOTO, SOCIAL_IMAGE } from '../data/media-kit.ts'
import { PROFILE } from '../data/profile.ts'
import { PROFILES } from '../data/profiles.ts'
import { enabledServices } from '../data/services.ts'
import { DEFAULT_LANG, LANGS, type Lang } from '../i18n/lang.ts'
import { pathOf, sectionHref, type PageId } from '../i18n/routes.ts'
import { UI } from '../i18n/ui.ts'
import { SITE_NAME } from '../site.ts'
import { absolute } from './paths.ts'
import { DEFAULT_SOURCES, type AgentSources } from './sources.ts'

/** The ids of the entities of the graph, on the canonical origin. */
export function entityIds(origin?: string): { organization: string; person: string; website: string } {
    return {
        organization: absolute('/#organization', origin),
        person: absolute('/#person', origin),
        website: absolute('/#website', origin)
    }
}

type Node = Record<string, unknown>

function organization(lang: Lang, origin?: string): Node {
    const ids = entityIds(origin)
    const logo = LOGOS.find((entry) => entry.brand === 'developassion' && entry.surface === 'light')
    return {
        '@type': 'Organization',
        '@id': ids.organization,
        name: LEGAL.name,
        legalName: `${LEGAL.name} ${LEGAL.form}`,
        url: absolute('/', origin),
        email: CONTACT.email,
        vatID: LEGAL.vatNumber,
        identifier: { '@type': 'PropertyValue', propertyID: 'BE enterprise number', value: LEGAL.companyNumber },
        foundingDate: PROFILE.companyStart,
        slogan: PROFILE.slogan,
        founder: { '@id': ids.person },
        address: {
            '@type': 'PostalAddress',
            streetAddress: LEGAL.office.street,
            postalCode: LEGAL.office.postcode,
            addressLocality: LEGAL.office.city,
            addressCountry: LEGAL.office.country[lang]
        },
        ...(logo === undefined ? {} : { logo: absolute(mediaKitHref(`${logo.file}.png`), origin) }),
        image: absolute(SOCIAL_IMAGE.path, origin),
        sameAs: [...PROFILES.map((profile) => profile.href), OPEN_SOURCE_LINKS.developassion]
    }
}

function person(lang: Lang, origin?: string): Node {
    const ids = entityIds(origin)
    return {
        '@type': 'Person',
        '@id': ids.person,
        name: PROFILE.name,
        jobTitle: PROFILE.role[lang],
        // My short bio: every number of it is confirmed (2026-12-20).
        description: PROFILE.bio.short[lang],
        url: absolute(pathOf('about', lang), origin),
        image: absolute(mediaKitHref(PHOTO.file), origin),
        worksFor: { '@id': ids.organization },
        homeLocation: { '@type': 'Country', name: PROFILE.country[lang] },
        sameAs: [PROFILE.links.site, ...PROFILES.map((profile) => profile.href)]
    }
}

function website(origin?: string): Node {
    const ids = entityIds(origin)
    return {
        '@type': 'WebSite',
        '@id': ids.website,
        url: absolute('/', origin),
        name: SITE_NAME,
        inLanguage: [...LANGS],
        publisher: { '@id': ids.organization }
    }
}

/** The structured data of a page in a language: one graph. */
export function structuredData(page: PageId, lang: Lang, sources: AgentSources = DEFAULT_SOURCES, origin?: string): Node {
    const ids = entityIds(origin)
    const meta = PAGES_COPY[lang][page]
    const pageUrl = absolute(pathOf(page, lang), origin)
    const graph: Node[] = [organization(lang, origin), person(lang, origin), website(origin)]
    const webPage: Node = {
        '@type': page === 'about' ? 'AboutPage' : page === 'contact' ? 'ContactPage' : 'WebPage',
        '@id': pageUrl,
        url: pageUrl,
        name: meta.title,
        description: meta.description,
        inLanguage: lang,
        isPartOf: { '@id': ids.website },
        about: { '@id': page === 'about' ? ids.person : ids.organization },
        primaryImageOfPage: { '@type': 'ImageObject', url: absolute(SOCIAL_IMAGE.path, origin), width: SOCIAL_IMAGE.width, height: SOCIAL_IMAGE.height },
        ...(lang === DEFAULT_LANG ? {} : { translationOfWork: { '@id': absolute(pathOf(page, DEFAULT_LANG), origin) } })
    }
    if (page !== 'home') {
        webPage['breadcrumb'] = {
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: UI[lang].pages.home, item: absolute(pathOf('home', lang), origin) },
                { '@type': 'ListItem', position: 2, name: meta.title, item: pageUrl }
            ]
        }
    }
    graph.push(webPage)
    if (page === 'home' || page === 'services') {
        for (const service of enabledServices(sources.services)) {
            graph.push({
                '@type': 'Service',
                '@id': absolute(sectionHref(service.id, lang), origin),
                name: service.name[lang],
                description: service.summary[lang],
                serviceType: service.name[lang],
                audience: { '@type': 'Audience', audienceType: service.audience[lang] },
                provider: { '@id': ids.organization },
                url: absolute(sectionHref(service.id, lang), origin),
                inLanguage: lang
            })
        }
    }
    return { '@context': 'https://schema.org', '@graph': graph }
}

/** The JSON of a data block, safe in HTML: no `<` can end the script element. */
export function jsonForHtml(value: unknown): string {
    return JSON.stringify(value).replace(/</gu, '\\u003c').replace(/\u2028/gu, '\\u2028').replace(/\u2029/gu, '\\u2029')
}
