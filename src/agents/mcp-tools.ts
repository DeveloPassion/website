// The tools of `/mcp`: read-only, each one reads the data files that the
// pages read, in English or in French (`lang`). There is no tool that writes
// or sends anything. A service whose switch is off is in no answer, a
// `[NEED]` fact is left out, and a number or a line that is not confirmed
// comes with `"confirmed": false` and a notice (rules of `./sources.ts`).
// This module runs in the Worker: it imports no Node module.

import { AGENTS_COPY } from '../copy/agents.ts'
import { PAGES_COPY } from '../copy/pages.ts'
import { CATALOG_STORE, FAMILIES, FAMILY_LINKS, type FamilyId, type Item } from '../data/catalog.ts'
import { CONTACT } from '../data/contact.ts'
import { LEGAL } from '../data/legal.ts'
import { LOGOS, mediaKitHref, PHOTO, SOCIAL_IMAGE, TEXT_FILES } from '../data/media-kit.ts'
import { NUMBERS, numberById } from '../data/numbers.ts'
import { PROFILE } from '../data/profile.ts'
import { PROFILES } from '../data/profiles.ts'
import { enabledServices, FORMATS } from '../data/services.ts'
import { PORTAL, SUPPORT } from '../data/support.ts'
import { AFFILIATE_PROGRAM, AUDIENCE, DEALS, DOORS, FEATURE_FORMATS, TOPICS } from '../data/topics.ts'
import { VALUES, valueLine } from '../data/values.ts'
import { LANGS, otherLang, type Lang } from '../i18n/lang.ts'
import { anchorHref, pathOf, ROUTES, sectionHref } from '../i18n/routes.ts'
import { isNeed } from '../lib/need.ts'
import { absolute, markdownPath } from './paths.ts'
import { agentItems, numberFact, type AgentSources } from './sources.ts'

/** A JSON Schema of the arguments of a tool. */
export interface ToolSchema {
    readonly type: 'object'
    readonly properties: Readonly<Record<string, Readonly<Record<string, unknown>>>>
    readonly required?: readonly string[]
    readonly additionalProperties: false
}

export interface ToolDefinition {
    readonly name: string
    readonly title: string
    readonly description: string
    readonly inputSchema: ToolSchema
    readonly annotations: {
        readonly title: string
        readonly readOnlyHint: true
        readonly destructiveHint: false
        readonly idempotentHint: true
        readonly openWorldHint: false
    }
}

/** The answer of a tool, or the reason why its arguments are refused. */
export type ToolOutcome = { readonly data: Record<string, unknown> } | { readonly refused: string }

interface Tool extends ToolDefinition {
    run(args: Readonly<Record<string, unknown>>, context: ToolContext): ToolOutcome
}

export interface ToolContext {
    readonly sources: AgentSources
    readonly origin?: string | undefined
}

const LANG_PROPERTY = {
    type: 'string',
    enum: [...LANGS],
    default: 'en',
    description: 'The language of the texts: en (English) or fr (French). Default en.'
} as const

const langOnly: ToolSchema = { type: 'object', properties: { lang: LANG_PROPERTY }, additionalProperties: false }

function annotations(title: string): ToolDefinition['annotations'] {
    return { title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}

/** An argument of a call: own properties only, so that a name every object inherits (`constructor`) is no argument. */
const argOf = (args: Readonly<Record<string, unknown>>, key: string): unknown => (Object.hasOwn(args, key) ? args[key] : undefined)

/** The arguments of a call checked against the schema of its tool: the refusal reason, or the language. */
function checkArgs(args: Readonly<Record<string, unknown>>, schema: ToolSchema): string | undefined {
    for (const key of Object.keys(args)) {
        if (!Object.hasOwn(schema.properties, key)) return `Unknown argument "${key}". Arguments: ${Object.keys(schema.properties).join(', ') || 'none'}.`
    }
    for (const key of schema.required ?? []) {
        if (argOf(args, key) === undefined) return `The argument "${key}" is required.`
    }
    for (const [key, property] of Object.entries(schema.properties)) {
        const value = argOf(args, key)
        if (value === undefined) continue
        if (typeof value !== property['type']) return `The argument "${key}" must be a ${String(property['type'])}.`
        const choices = property['enum']
        if (Array.isArray(choices) && !choices.includes(value)) return `The argument "${key}" must be one of: ${choices.join(', ')}.`
        if (typeof value === 'string') {
            const min = property['minLength']
            const max = property['maxLength']
            if (typeof min === 'number' && value.trim().length < min) return `The argument "${key}" is too short.`
            if (typeof max === 'number' && value.length > max) return `The argument "${key}" is longer than ${String(max)} characters.`
        }
    }
    return undefined
}

const langOf = (args: Readonly<Record<string, unknown>>): Lang => (argOf(args, 'lang') === 'fr' ? 'fr' : 'en')

/** The notice of an answer that holds an item that is not confirmed. */
function withNotice(data: Record<string, unknown>, lang: Lang): Record<string, unknown> {
    return JSON.stringify(data).includes('"confirmed":false') ? { ...data, notice: AGENTS_COPY[lang].unconfirmedNotice } : data
}

function pageLinks(id: Parameters<typeof pathOf>[0], lang: Lang, origin?: string): { url: string; markdownUrl: string } {
    return { url: absolute(pathOf(id, lang), origin), markdownUrl: absolute(markdownPath(pathOf(id, lang)), origin) }
}

function itemOut(item: Item, lang: Lang, items: readonly Item[]): Record<string, unknown> {
    const line = item.line[lang]
    return {
        id: item.id,
        name: item.name,
        url: item.href,
        line: line ?? item.line.en,
        ...(line === undefined ? { lineLang: 'en' } : {}),
        status: item.status,
        ...(item.lang === undefined ? {} : { itemLang: item.lang }),
        ...(item.parts === undefined
            ? {}
            : {
                  parts: item.parts.flatMap((part) => {
                      const target = items.find((entry) => entry.id === part.item)
                      return target === undefined ? [] : [{ id: target.id, name: target.name, url: target.href }]
                  })
              })
    }
}

const TOOLS: readonly Tool[] = [
    {
        name: 'get_profile',
        title: 'Who Sébastien Dubois is',
        description:
            'Who Sébastien Dubois is and what his company DeveloPassion is: role, short and long bio, background, values, the company details (legal name, VAT number, registered office), the official profiles and the numbers with the date of their last check.',
        inputSchema: langOnly,
        annotations: annotations('Who Sébastien Dubois is'),
        run(args, { origin }) {
            const lang = langOf(args)
            const court = LEGAL.register.court
            return {
                data: withNotice(
                    {
                        name: PROFILE.name,
                        role: PROFILE.role[lang],
                        founderOf: PROFILE.founderOf[lang],
                        country: PROFILE.country[lang],
                        summary: PROFILE.summary[lang],
                        bio: { short: PROFILE.bio.short[lang], long: PROFILE.bio.long.map((paragraph) => paragraph[lang]) },
                        dayJob: PROFILE.dayJob[lang],
                        companyStart: PROFILE.companyStart,
                        inItSince: PROFILE.inItSince,
                        slogan: PROFILE.slogan,
                        values: VALUES.map((value) => ({ title: value.title[lang], line: valueLine(value, lang) })),
                        company: {
                            name: LEGAL.name,
                            legalName: `${LEGAL.name} ${LEGAL.form}`,
                            legalForm: LEGAL.formLong[lang],
                            registeredOffice: {
                                street: LEGAL.office.street,
                                postcode: LEGAL.office.postcode,
                                city: LEGAL.office.city,
                                country: LEGAL.office.country[lang]
                            },
                            companyNumber: LEGAL.companyNumber,
                            vatNumber: LEGAL.vatNumber,
                            // The court of the register is still a `[NEED]` marker: it stays out.
                            ...(isNeed(court) ? {} : { register: `${LEGAL.register.name} ${court}` }),
                            email: CONTACT.email,
                            url: absolute('/', origin)
                        },
                        links: PROFILE.links,
                        profiles: PROFILES.map((profile) => ({ name: profile.name, url: profile.href })),
                        numbers: NUMBERS.map((number) => {
                            const fact = numberFact(number.id, lang)
                            return { id: number.id, label: number.label[lang], value: number.value, text: fact.text, checked: number.checked, confirmed: number.confirmed }
                        }),
                        page: pageLinks('about', lang, origin)
                    },
                    lang
                )
            }
        }
    },
    {
        name: 'list_services',
        title: 'Services and formats',
        description:
            'The services that DeveloPassion sells (for example AI adoption for organizations and PKM coaching), with their audience, their points and their formats, and the four fixed formats. No prices: write or book a call to talk about one.',
        inputSchema: langOnly,
        annotations: annotations('Services and formats'),
        run(args, { sources, origin }) {
            const lang = langOf(args)
            const format = (id: string): Record<string, string> | undefined => {
                const entry = FORMATS.find((candidate) => candidate.id === id)
                return entry === undefined ? undefined : { id: entry.id, name: entry.name[lang], how: entry.how[lang] }
            }
            return {
                data: {
                    services: enabledServices(sources.services).map((service) => ({
                        id: service.id,
                        name: service.name[lang],
                        lead: service.lead,
                        audience: service.audience[lang],
                        short: service.short[lang],
                        summary: service.summary[lang],
                        points: service.points.map((point) => point[lang]),
                        formats: service.formats.map(format).filter((entry) => entry !== undefined),
                        url: absolute(sectionHref(service.id, lang), origin)
                    })),
                    formats: FORMATS.map((entry) => ({ id: entry.id, name: entry.name[lang], how: entry.how[lang] })),
                    contact: { email: CONTACT.email, booking: CONTACT.booking.href },
                    page: pageLinks('services', lang, origin)
                }
            }
        }
    },
    {
        name: 'list_catalog',
        title: 'What Sébastien Dubois makes',
        description:
            'The catalog of what Sébastien Dubois makes, by family: products, free resources, courses, books, sites, the newsletter, the community, Obsidian plugins and open source. Each item has a name, one line and the link to where it lives.',
        inputSchema: {
            type: 'object',
            properties: {
                lang: LANG_PROPERTY,
                family: { type: 'string', enum: FAMILIES.map((family) => family.id), description: 'Only this family. Default: every family.' }
            },
            additionalProperties: false
        },
        annotations: annotations('What Sébastien Dubois makes'),
        run(args, { sources, origin }) {
            const lang = langOf(args)
            const items = agentItems(sources)
            const only = argOf(args, 'family') as FamilyId | undefined
            return {
                data: withNotice(
                    {
                        families: FAMILIES.filter((family) => only === undefined || family.id === only).map((family) => {
                            const members = items.filter((item) => item.family === family.id)
                            const count =
                                family.count.from === 'items'
                                    ? { value: members.filter((item) => item.shown !== false).reduce((sum, item) => sum + (item.units ?? 1), 0), confirmed: true }
                                    : (() => {
                                          const fact = numberFact(family.count.id, lang)
                                          return { value: fact.value, plus: numberById(family.count.id).plus, checked: fact.checked, confirmed: fact.confirmed }
                                      })()
                            const link = FAMILY_LINKS[family.id]
                            return {
                                id: family.id,
                                name: family.name[lang],
                                blurb: family.blurb[lang],
                                count,
                                url: absolute(sectionHref(family.id, lang), origin),
                                ...(link === undefined ? {} : { link }),
                                items: members.map((item) => itemOut(item, lang, items))
                            }
                        }),
                        store: CATALOG_STORE,
                        page: pageLinks('what-i-make', lang, origin)
                    },
                    lang
                )
            }
        }
    },
    {
        name: 'search_catalog',
        title: 'Search the catalog',
        description:
            'Search the catalog by words, in English and in French: every word must appear in the name, the line or the family of an item. Accents and case do not matter.',
        inputSchema: {
            type: 'object',
            properties: {
                query: { type: 'string', minLength: 1, maxLength: 100, description: 'One or more words, for example "obsidian plugin".' },
                lang: LANG_PROPERTY
            },
            required: ['query'],
            additionalProperties: false
        },
        annotations: annotations('Search the catalog'),
        run(args, { sources }) {
            const lang = langOf(args)
            const fold = (value: string): string => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
            const words = fold(String(argOf(args, 'query'))).split(/[^\p{L}\p{N}]+/u).filter((word) => word !== '')
            if (words.length === 0) return { refused: 'The query has no word.' }
            const items = agentItems(sources)
            const matches = items.filter((item) => {
                const family = FAMILIES.find((entry) => entry.id === item.family)
                const haystack = fold(
                    [item.name, item.line.en, item.line.fr ?? '', family?.name.en ?? '', family?.name.fr ?? ''].join(' ')
                )
                return words.every((word) => haystack.includes(word))
            })
            return {
                data: {
                    query: argOf(args, 'query'),
                    results: matches.map((item) => ({
                        ...itemOut(item, lang, items),
                        family: FAMILIES.find((entry) => entry.id === item.family)?.name[lang] ?? item.family
                    }))
                }
            }
        }
    },
    {
        name: 'get_media_kit',
        title: 'Media kit',
        description:
            'The media kit of Sébastien Dubois for hosts and journalists: the portrait, the logos (SVG and PNG), the bio files in English and French, and the topics he speaks about, with their download URLs.',
        inputSchema: langOnly,
        annotations: annotations('Media kit'),
        run(args, { origin }) {
            const lang = langOf(args)
            const files = (pair: { en: string; fr: string }): Record<string, string> =>
                Object.fromEntries(LANGS.map((code) => [code, absolute(mediaKitHref(pair[code]), origin)]))
            return {
                data: {
                    photo: { url: absolute(mediaKitHref(PHOTO.file), origin), width: PHOTO.width, height: PHOTO.height, alt: PHOTO.alt[lang] },
                    logos: LOGOS.map((logo) => ({
                        brand: logo.brand,
                        name: logo.name[lang],
                        use: logo.use[lang],
                        surface: logo.surface,
                        alt: logo.alt[lang],
                        svg: absolute(mediaKitHref(`${logo.file}.svg`), origin),
                        png: absolute(mediaKitHref(`${logo.file}.png`), origin)
                    })),
                    bios: { short: files(TEXT_FILES.bioShort), long: files(TEXT_FILES.bioLong) },
                    topicsFiles: files(TEXT_FILES.topics),
                    topics: TOPICS.map((topic) => topic[lang]),
                    socialImage: { url: absolute(SOCIAL_IMAGE.path, origin), width: SOCIAL_IMAGE.width, height: SOCIAL_IMAGE.height, alt: SOCIAL_IMAGE.alt[lang] },
                    page: pageLinks('media-kit', lang, origin)
                }
            }
        }
    },
    {
        name: 'get_contact',
        title: 'Contact and booking',
        description:
            'How to reach Sébastien Dubois: the email address, the link to book a call, what to write about (feature me, sponsor me or make a deal, partner with me, the services), and the customer support entries.',
        inputSchema: langOnly,
        annotations: annotations('Contact and booking'),
        run(args, { sources, origin }) {
            const lang = langOf(args)
            return {
                data: withNotice(
                    {
                        email: CONTACT.email,
                        booking: { url: CONTACT.booking.href, minutes: CONTACT.booking.minutes },
                        security: CONTACT.security,
                        languages: ['en', 'fr'],
                        workWithMe: DOORS.map((door) => ({ id: door.id, title: door.title[lang], text: door.text[lang], url: absolute(anchorHref(door.id, lang), origin) })),
                        services: enabledServices(sources.services).map((service) => ({
                            id: service.id,
                            name: service.name[lang],
                            url: absolute(sectionHref(service.id, lang), origin)
                        })),
                        featureMe: { topics: TOPICS.map((topic) => topic[lang]), formats: FEATURE_FORMATS.map((line) => ({ text: line.text[lang], confirmed: line.confirmed })) },
                        sponsorOrDeal: { audience: AUDIENCE[lang], deals: DEALS.map((line) => ({ text: line.text[lang], confirmed: line.confirmed })) },
                        affiliateProgram: { name: AFFILIATE_PROGRAM.name, url: AFFILIATE_PROGRAM.href },
                        support: {
                            entries: SUPPORT.map((entry) => ({
                                id: entry.id,
                                title: entry.title[lang],
                                text: entry.text[lang],
                                links: entry.id === 'person' ? [{ label: CONTACT.email, url: `mailto:${CONTACT.email}` }] : entry.links.map((link) => ({ label: link.label[lang], url: link.href })),
                                confirmed: entry.confirmed
                            })),
                            ...(PORTAL.live ? { portal: { name: PORTAL.name, url: PORTAL.href } } : {}),
                            page: pageLinks('support', lang, origin)
                        },
                        page: pageLinks('contact', lang, origin)
                    },
                    lang
                )
            }
        }
    },
    {
        name: 'list_pages',
        title: 'Pages of the site',
        description:
            'The pages of developassion.be in one language, with their title, description, URL, the URL of their Markdown form and the URL of the same page in the other language.',
        inputSchema: langOnly,
        annotations: annotations('Pages of the site'),
        run(args, { origin }) {
            const lang = langOf(args)
            const other = otherLang(lang)
            return {
                data: {
                    pages: ROUTES.map((route) => ({
                        id: route.id,
                        title: PAGES_COPY[lang][route.id].title,
                        description: PAGES_COPY[lang][route.id].description,
                        url: absolute(route[lang], origin),
                        markdownUrl: absolute(markdownPath(route[lang]), origin),
                        [other]: absolute(route[other], origin)
                    }))
                }
            }
        }
    }
]

/** The definitions of the tools, in a stable order. */
export function toolDefinitions(): ToolDefinition[] {
    return TOOLS.map(({ name, title, description, inputSchema, annotations: notes }) => ({ name, title, description, inputSchema, annotations: notes }))
}

/** Runs a tool: `undefined` for an unknown tool. */
export function runTool(name: string, args: Readonly<Record<string, unknown>>, context: ToolContext): ToolOutcome | undefined {
    const tool = TOOLS.find((entry) => entry.name === name)
    if (tool === undefined) return undefined
    const refused = checkArgs(args, tool.inputSchema)
    return refused === undefined ? tool.run(args, context) : { refused }
}
