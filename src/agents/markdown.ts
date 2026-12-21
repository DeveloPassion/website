// The Markdown form of each page and language (section 2.3 of the site map):
// made at build time from the same dictionaries and data files as the page,
// not from its HTML. Each function follows the blocks of its page component
// (`src/components/*Page.astro`), in the same order, and the rules of
// `./sources.ts`: a service whose switch is off is not there, a `[NEED]`
// fact is left out, a fact that is not confirmed carries the mark "not
// confirmed".

import { ABOUT_COPY } from '../copy/about.ts'
import { ACCESSIBILITY_COPY } from '../copy/accessibility.ts'
import { AGENTS_COPY } from '../copy/agents.ts'
import { CONTACT_COPY } from '../copy/contact.ts'
import { HOME_COPY } from '../copy/home.ts'
import { LEGAL_COPY } from '../copy/legal.ts'
import { MEDIA_KIT_COPY } from '../copy/media-kit.ts'
import { PAGES_COPY } from '../copy/pages.ts'
import { PRIVACY_COPY } from '../copy/privacy.ts'
import { SERVICES_COPY } from '../copy/services.ts'
import { SUPPORT_COPY } from '../copy/support.ts'
import { TERMS_COPY } from '../copy/terms.ts'
import { TESTIMONIALS_COPY } from '../copy/testimonials.ts'
import { WHAT_I_MAKE_COPY } from '../copy/what-i-make.ts'
import { WORK_WITH_ME_COPY } from '../copy/work-with-me.ts'
import { FAMILIES, familyCount, FAMILY_LINKS, OPEN_SOURCE_LINKS, type Family, type Item } from '../data/catalog.ts'
import { CONTACT } from '../data/contact.ts'
import { LEGAL, TERMS, TERMS_NAME } from '../data/legal.ts'
import { TERMS_V2_HEADING, TERMS_V2_SECTIONS } from '../legal/terms-v2.ts'
import { fileName, filesInOrder, LOGOS, mediaKitHref, PHOTO, TEXT_FILES } from '../data/media-kit.ts'
import { HOME_BAND, numberById, type NumberId } from '../data/numbers.ts'
import { ACCESSIBILITY_STATEMENT, PRIVACY_POLICY } from '../data/policies.ts'
import { PROFILE } from '../data/profile.ts'
import { profileById } from '../data/profiles.ts'
import { enabledService, enabledServices, FORMATS, LEAD_PROOF, leadService } from '../data/services.ts'
import { openPortal, SUPPORT } from '../data/support.ts'
import { homeTestimonials, testimonialGroups, type ProductTestimonial } from '../data/testimonials.ts'
import { AFFILIATE_PROGRAM, AUDIENCE, DOORS, TOPICS } from '../data/topics.ts'
import { homeValues, valueHome, valueLine, VALUES } from '../data/values.ts'
import { formatDate, formatMonth, formatNumber, LOCALE, otherLang, type Lang } from '../i18n/lang.ts'
import { anchorHref, pathOf, sectionHref, type PageId } from '../i18n/routes.ts'
import { fill, UI } from '../i18n/ui.ts'
import { pieces } from '../lib/marks.ts'
import { listItems, paragraphs } from '../lib/media-kit-files.ts'
import { SITE_NAME } from '../site.ts'
import { blocks, frontMatter, link, list, text, url } from './markdown-text.ts'
import { markdownPath } from './paths.ts'
import { agentItems, DEFAULT_SOURCES, marked, numberFact, type AgentSources } from './sources.ts'

/** A text of a dictionary with its `{name}` marks filled by Markdown pieces. Text parts are escaped. */
function fillMd(template: string, values: Readonly<Record<string, string>>): string {
    return pieces(template)
        .map((piece) => {
            if ('text' in piece) return text(piece.text)
            const value = values[piece.mark]
            if (value === undefined) throw new Error(`No value for {${piece.mark}} in "${template}"`)
            return value
        })
        .join('')
}

/** A number with its date in parentheses, and the mark when it is not confirmed: "(16 Dec 2026, not confirmed)". */
function dateNote(id: NumberId, lang: Lang): string {
    const fact = numberFact(id, lang)
    return `(${fact.date}${fact.confirmed ? '' : `, ${AGENTS_COPY[lang].notConfirmed}`})`
}

const mail = `mailto:${CONTACT.email}`
const strong = (value: string): string => `**${text(value)}**`

function home(lang: Lang, sources: AgentSources): string {
    const copy = HOME_COPY[lang]
    const ui = UI[lang]
    const lead = leadService(sources.services)
    const others = enabledServices(sources.services).filter((service) => !service.lead)
    const years = numberById('years-in-it').value
    const band = HOME_BAND.map((id) => {
        const number = numberById(id)
        const fact = numberFact(id, lang)
        const when =
            number.period === undefined
                ? fact.date
                : number.period.to === undefined
                  ? fill(ui.period.since, { from: number.period.from })
                  : fill(ui.period.range, { from: number.period.from, to: number.period.to })
        return marked(`${strong(fact.text)} ${text(number.label[lang])} (${text(when)})`, fact.confirmed, lang)
    })
    const count = (family: Family): string => {
        if (family.count.from !== 'number') {
            return formatNumber(familyCount(family, agentItems(sources)), lang)
        }
        const fact = numberFact(family.count.id, lang)
        return marked(fact.text, fact.confirmed, lang)
    }
    return blocks([
        `# ${text(`${copy.hero.titleStart}${copy.hero.titleAccent}${copy.hero.titleEnd}`)}`,
        text(copy.hero.lead),
        list([link(copy.hero.primary, pathOf('work-with-me', lang)), link(copy.hero.secondary, pathOf('what-i-make', lang))]),
        text(`${LEGAL.name} ${LEGAL.form} · ${PROFILE.country[lang]} · ${fill(copy.hero.since, { month: formatMonth(PROFILE.companyStart, lang) })}`),
        `## ${text(copy.doors.title)}`,
        ...DOORS.map((door) => `### ${text(door.title[lang])}\n\n${text(door.text[lang])} ${link(door.more[lang], anchorHref(door.id, lang))}`),
        `## ${text(copy.numbers.title)}`,
        text(PROFILE.slogan),
        list(band),
        `## ${text(copy.services.title)}`,
        lead !== undefined &&
            [
                `### ${text(lead.name[lang])}`,
                text(lead.short[lang]),
                list(Object.values(copy.services.lead.items).map(text)),
                list([link(copy.services.lead.primary, pathOf('services', lang)), link(copy.services.lead.secondary, CONTACT.booking.href)])
            ].join('\n\n'),
        `### ${text(copy.services.formats)}`,
        list(FORMATS.map((format) => `${text(format.name[lang])}: ${text(format.how[lang])}`)),
        ...others.map((service) => `### ${link(service.name[lang], sectionHref(service.id, lang))}\n\n${text(service.short[lang])}`),
        `## ${text(copy.make.title)}`,
        text(copy.make.lead),
        list(FAMILIES.map((family) => `${link(family.name[lang], sectionHref(family.id, lang))} (${count(family)}): ${text(family.blurb[lang])}`)),
        `## ${text(TESTIMONIALS_COPY[lang].home.title)}`,
        text(TESTIMONIALS_COPY[lang].agents.home),
        homeTestimonials().map((testimonial) => quote(testimonial, lang, true)).join('\n\n'),
        link(TESTIMONIALS_COPY[lang].home.more, pathOf('testimonials', lang)),
        `## ${text(fill(copy.about.title, { years }))}`,
        text(PROFILE.summary[lang]),
        list(homeValues().map((value) => `${strong(value.title[lang])}: ${text(valueHome(value, lang))}`)),
        link(copy.about.more, pathOf('about', lang)),
        `## ${text(copy.contact.title)}`,
        text(fill(copy.contact.text, { minutes: CONTACT.booking.minutes })),
        list([link(CONTACT.email, mail), link(copy.contact.book, CONTACT.booking.href)])
    ])
}

/** A quote as a Markdown block quote, in English, with its author and the product. */
function quote(testimonial: ProductTestimonial, lang: Lang, withProduct: boolean): string {
    const who = [testimonial.role, testimonial.company].filter((part): part is string => part !== null).join(', ')
    const copy = TESTIMONIALS_COPY[lang]
    const parts = [
        `${strong(testimonial.author)}${who === '' ? '' : `, ${text(who)}`}`,
        withProduct ? link(testimonial.name, testimonial.href) : undefined,
        testimonial.sourceUrl === null ? undefined : link(copy.quote.source, testimonial.sourceUrl)
    ].filter((part): part is string => part !== undefined)
    return `> ${text(testimonial.quote)}\n>\n> ${parts.join(' · ')}`
}

function testimonials(lang: Lang): string {
    const copy = TESTIMONIALS_COPY[lang]
    return blocks([
        `# ${text(copy.head.title)}`,
        text(copy.head.lead),
        text(copy.agents.page),
        ...testimonialGroups().map((group) =>
            [
                `## ${text(fill(copy.group.label, { product: group.name }))}`,
                link(copy.group.product, group.href),
                ...group.testimonials.map((testimonial) => quote(testimonial, lang, false))
            ].join('\n\n')
        )
    ])
}

function workWithMe(lang: Lang, sources: AgentSources): string {
    const copy = WORK_WITH_ME_COPY[lang]
    const cta = (texts: { text: string; email: string; book: string }): string =>
        `${text(texts.text)}\n\n${list([link(texts.email, mail), link(texts.book, CONTACT.booking.href)])}`
    const stat = (id: NumberId, label: string): string => {
        return `${strong(numberFact(id, lang).text)} ${text(label)} ${dateNote(id, lang)}`
    }
    return blocks([
        `# ${text(copy.head.title)}`,
        text(copy.head.lead),
        `## ${text(copy.feature.title)}`,
        text(copy.feature.audience),
        `### ${text(copy.feature.topicsTitle)}`,
        list(TOPICS.map((topic) => text(topic[lang]))),
        `### ${text(copy.feature.formatsTitle)}`,
        list(sources.formats.map((format) => marked(text(format.text[lang]), format.confirmed, lang))),
        `### ${link(copy.feature.mediaKit.title, pathOf('media-kit', lang))}`,
        text(copy.feature.mediaKit.text),
        cta(copy.feature.cta),
        `## ${text(copy.sponsor.title)}`,
        text(copy.sponsor.audience),
        `### ${text(copy.sponsor.reachTitle)}`,
        list([
            stat('newsletter-readers', copy.sponsor.stats.newsletter),
            stat('knowii-members', copy.sponsor.stats.members),
            `${strong(copy.sponsor.stats.notesValue)} ${text(copy.sponsor.stats.notes)} (${text(copy.sponsor.stats.notesDate)})`
        ]),
        text(AUDIENCE[lang]),
        `### ${text(copy.sponsor.dealsTitle)}`,
        list(sources.deals.map((deal) => marked(text(deal.text[lang]), deal.confirmed, lang))),
        text(copy.sponsor.note),
        cta(copy.sponsor.cta),
        `## ${text(copy.partner.title)}`,
        text(copy.partner.audience),
        `### ${link(AFFILIATE_PROGRAM.name, AFFILIATE_PROGRAM.href)}`,
        `${text(copy.partner.affiliate.text)} ${link(copy.partner.affiliate.link, AFFILIATE_PROGRAM.href)}`,
        `### ${text(copy.partner.joint.title)}`,
        text(copy.partner.joint.text),
        text(copy.partner.disclosure),
        cta(copy.partner.cta),
        `## ${text(copy.servicesCard.title)}`,
        `${text(copy.servicesCard.text)} ${link(copy.servicesCard.link, pathOf('services', lang))}`
    ])
}

function services(lang: Lang, sources: AgentSources): string {
    const copy = SERVICES_COPY[lang]
    const lead = leadService(sources.services)
    const pkm = enabledService('pkm-coaching', sources.services)
    const cto = enabledService('fractional-cto', sources.services)
    const software = enabledService('software', sources.services)
    const years = numberById('years-in-it').value
    const slides = sources.items.find((item) => item.id === LEAD_PROOF.slidesItem)
    const leadFormats = FORMATS.filter((format) => lead?.formats.includes(format.id))
    return blocks([
        `# ${text(copy.head.title)}`,
        text(copy.head.lead),
        lead !== undefined &&
            [
                `## ${text(lead.name[lang])}`,
                text(lead.audience[lang]),
                text(lead.summary[lang]),
                list(lead.points.map((point) => text(point[lang]))),
                list([link(copy.ai.primary, mail), link(copy.ai.secondary, CONTACT.booking.href)]),
                `### ${text(copy.ai.formatsTitle)}`,
                list(leadFormats.map((format) => `${text(format.name[lang])}: ${text(format.how[lang])}`)),
                `${text(copy.ai.formatsNote)} ${link(copy.ai.formatsLink, sectionHref('formats', lang))}`,
                `## ${text(fill(copy.proof.title, { years }))}`,
                `### ${text(copy.proof.background.title)}`,
                `${text(fill(copy.proof.background.text, { years }))} ${link(copy.proof.background.link, pathOf('about', lang))}`,
                `### ${text(copy.proof.aiWork.title)}`,
                `${text(copy.proof.aiWork.text)} ${link(copy.proof.aiWork.link, LEAD_PROOF.articles)}`,
                slides !== undefined &&
                    `### ${text(copy.proof.workshop.title)} (${text(copy.proof.workshop.tag)})\n\n${text(copy.proof.workshop.text)} ${link(copy.proof.workshop.link, slides.href)}`
            ]
                .filter((part): part is string => typeof part === 'string')
                .join('\n\n'),
        (pkm !== undefined || cto !== undefined || software !== undefined) && `## ${text(copy.more.title)}`,
        pkm !== undefined &&
            `### ${text(pkm.name[lang])}\n\n${text(pkm.audience[lang])}\n\n${text(pkm.summary[lang])}\n\n${list([link(copy.pkm.write, mail), link(copy.pkm.book, CONTACT.booking.href)])}`,
        cto !== undefined &&
            `### ${text(cto.name[lang])}\n\n${text(cto.audience[lang])}\n\n${text(cto.summary[lang])}\n\n${list([link(copy.cto.write, mail)])}`,
        software !== undefined && `### ${text(software.name[lang])}\n\n${text(software.summary[lang])} ${link(copy.software.write, mail)}`,
        `## ${text(copy.formats.title)}`,
        text(copy.formats.text),
        list(FORMATS.map((format) => `${strong(format.name[lang])} (${text(copy.formats.items[format.id].length)}): ${text(copy.formats.items[format.id].text)}`)),
        `${text(copy.cta.text)}\n\n${list([link(copy.cta.primary, mail), link(copy.cta.secondary, CONTACT.booking.href)])}`
    ])
}

function about(lang: Lang, sources: AgentSources): string {
    const copy = ABOUT_COPY[lang]
    const value = (id: NumberId): string => formatNumber(numberById(id).value, lang)
    const years = numberById('years-in-it').value
    const month = formatMonth(PROFILE.companyStart, lang)
    const book = (id: string): string => `*${text(sources.items.find((item) => item.id === id)?.name ?? id)}*`
    const fact = (term: string, detail: string): string => `${strong(term)}: ${detail}`
    return blocks([
        `# ${text(copy.head.title)}`,
        text(fill(copy.head.lead, { years })),
        `## ${text(copy.facts.label)}`,
        list([
            fact(copy.facts.company.term, text(fill(copy.facts.company.value, { company: LEGAL.name, month }))),
            fact(copy.facts.books.term, text(fill(copy.facts.books.value, { n: value('books') }))),
            fact(copy.facts.plugins.term, `${text(fill(copy.facts.plugins.value, { n: value('obsidian-plugins') }))} ${dateNote('obsidian-plugins', lang)}`),
            fact(copy.facts.newsletter.term, `${text(fill(copy.facts.newsletter.value, { n: value('newsletter-readers') }))} ${dateNote('newsletter-readers', lang)}`)
        ]),
        `## ${text(copy.story.title)}`,
        text(fill(copy.story.p1, { years })),
        fillMd(copy.story.p2, {
            month: text(month),
            readers: value('newsletter-readers'),
            owners: value('osk-owners'),
            members: value('knowii-members'),
            readersDate: dateNote('newsletter-readers', lang),
            ownersDate: dateNote('osk-owners', lang),
            membersDate: dateNote('knowii-members', lang)
        }),
        fillMd(copy.story.p3, {
            plugins: value('obsidian-plugins'),
            typescript: book('learn-typescript'),
            devConcepts: book('dev-concepts'),
            searchHandbook: book('obsidian-search-handbook'),
            pluginsDate: dateNote('obsidian-plugins', lang)
        }),
        text(copy.story.p4),
        `## ${text(copy.strengths.title)}`,
        list(copy.strengths.items.map(text)),
        text(copy.strengths.p1),
        `## ${text(copy.ai.title)}`,
        text(copy.ai.p1),
        text(copy.ai.p2),
        `## ${text(copy.values.title)}`,
        list(VALUES.map((entry) => `${strong(entry.title[lang])}: ${text(valueLine(entry, lang))}`)),
        `## ${text(copy.outside.title)}`,
        text(copy.outside.p1),
        fillMd(copy.outside.p2, {
            about: link(copy.outside.about, PROFILE.links.about),
            now: link(copy.outside.now, PROFILE.links.now)
        }),
        `${text(copy.cta.text)}\n\n${list([link(copy.cta.write, mail), link(copy.cta.book, CONTACT.booking.href)])}`
    ])
}

/** The items of a family that the catalog page shows, from the sources. */
function familyItems(family: Family, sources: AgentSources): readonly Item[] {
    return agentItems(sources).filter((item) => item.family === family.id && item.shown !== false)
}

function whatIMake(lang: Lang, sources: AgentSources): string {
    const copy = WHAT_I_MAKE_COPY[lang]
    const ui = UI[lang]
    const items = agentItems(sources)
    const byId = (id: string): Item | undefined => items.find((item) => item.id === id)
    const community = byId('knowii-community')
    const itemLine = (item: Item): string => {
        const line = item.line[lang]
        const parts = item.parts
            ?.map((part) => ({ label: part.label[lang], target: byId(part.item) }))
            .filter((part): part is { label: string; target: Item } => part.target !== undefined)
        const partsText =
            parts === undefined
                ? ''
                : ` ${pieces(copy.parts)
                      .map((piece) => {
                          if ('text' in piece) return text(piece.text)
                          const part = parts[piece.mark === 'first' ? 0 : 1]
                          return part === undefined ? '' : link(part.label, part.target.href)
                      })
                      .join('')}`
        let asof = ''
        if (item.number !== undefined) {
            const fact = numberFact(item.number, lang)
            const template = copy.asof[item.number as keyof typeof copy.asof]
            asof = ` (${marked(text(fill(template, { n: fact.text, date: fact.date })), fact.confirmed, lang)})`
        }
        const marks = [item.lang === 'fr' ? ui.marks.inFrench : undefined, line === undefined ? ui.marks.inEnglish : undefined]
            .filter((mark): mark is string => mark !== undefined)
            .map((mark) => ` (${text(mark)})`)
            .join('')
        return `${link(item.name, item.href)}: ${text(line ?? item.line.en)}${partsText}${asof}${marks}`
    }
    const openSource = copy.families['open-source']
    const familyBlock = (family: Family): string => {
        const texts = copy.families[family.id]
        const shown = familyItems(family, sources)
        let count: string
        if (family.count.from !== 'number') {
            count = `${strong(formatNumber(familyCount(family, items), lang))} ${text(texts.count)}`
        } else {
            const fact = numberFact(family.count.id, lang)
            count = marked(`${strong(fact.text)} ${text(texts.count)} (${fact.date})`, fact.confirmed, lang)
        }
        const intro = pieces(texts.intro)
            .map((piece) => ('text' in piece ? text(piece.text) : community === undefined ? '' : link(community.name, sectionHref(community.family, lang))))
            .join('')
        const main = shown.filter((item) => item.group === undefined)
        const grouped = shown.filter((item) => item.group === 'audio-video')
        const labels: Readonly<Record<string, string | undefined>> = texts
        const familyLink =
            family.id === 'plugins'
                ? link(copy.families.plugins.link, profileById('obsidian').href)
                : FAMILY_LINKS[family.id] !== undefined && labels['link'] !== undefined
                  ? link(labels['link'], FAMILY_LINKS[family.id] ?? '')
                  : undefined
        return [
            `## ${text(family.name[lang])}`,
            count,
            intro,
            list(main.map(itemLine)),
            grouped.length > 0 && `### ${text(copy.families.newsletter.audioVideo)}\n\n${list(grouped.map(itemLine))}`,
            familyLink,
            family.id === 'open-source' &&
                list([
                    link(openSource.sponsor, profileById('github-sponsors').href),
                    link(openSource.profile, profileById('github').href),
                    link(openSource.repositories, OPEN_SOURCE_LINKS.repositories),
                    link(openSource.developassion, OPEN_SOURCE_LINKS.developassion),
                    link(openSource.knowiiOss, OPEN_SOURCE_LINKS.knowiiOss)
                ])
        ]
            .filter((part): part is string => typeof part === 'string' && part !== '')
            .join('\n\n')
    }
    return blocks([
        `# ${text(copy.head.title)}`,
        text(copy.head.lead),
        ...FAMILIES.map(familyBlock),
        `${text(copy.cta.text)}\n\n${list([link(copy.cta.primary, pathOf('work-with-me', lang)), link(copy.cta.secondary, mail)])}`
    ])
}

function mediaKit(lang: Lang): string {
    const copy = MEDIA_KIT_COPY[lang]
    const fileLabel = (code: Lang): string => (code === 'en' ? copy.bios.fileEn : copy.bios.fileFr)
    const bio = (title: string, files: { en: string; fr: string }): string =>
        [
            `### ${text(title)}`,
            ...paragraphs(files[lang], lang).map(text),
            list(filesInOrder(files, lang).map((file) => link(fileLabel(file.lang), mediaKitHref(file.file))))
        ].join('\n\n')
    const brands = [
        { id: 'developassion', title: copy.logos.developassion },
        { id: 'knowii', title: copy.logos.knowii }
    ] as const
    return blocks([
        `# ${text(copy.head.title)}`,
        text(copy.head.lead),
        `## ${text(copy.bios.title)}`,
        text(copy.bios.text),
        bio(copy.bios.short, TEXT_FILES.bioShort),
        bio(copy.bios.long, TEXT_FILES.bioLong),
        `## ${text(copy.portrait.title)}`,
        text(copy.portrait.text),
        `![${text(PHOTO.alt[lang])}](${url(mediaKitHref(PHOTO.file))})`,
        `${text(fileName(PHOTO.file))}: ${text(fill(copy.portrait.meta, { width: PHOTO.width, height: PHOTO.height }))} ${link(copy.portrait.download, mediaKitHref(PHOTO.file))}`,
        `## ${text(copy.logos.title)}`,
        text(copy.logos.text),
        ...brands.map(
            (brand) =>
                `### ${text(brand.title)}\n\n${list(
                    LOGOS.filter((logo) => logo.brand === brand.id).map(
                        (logo) =>
                            `${strong(logo.name[lang])}: ${text(logo.use[lang])} ${link(copy.logos.svg, mediaKitHref(`${logo.file}.svg`))}, ${link(copy.logos.png, mediaKitHref(`${logo.file}.png`))}`
                    )
                )}`
        ),
        text(copy.logos.note),
        `## ${text(copy.topics.title)}`,
        text(copy.topics.text),
        list(listItems(TEXT_FILES.topics[lang], lang).map(text)),
        `## ${text(copy.contact.title)}`,
        text(copy.contact.text),
        list([
            `${strong(copy.contact.email)}: ${link(CONTACT.email, mail)}`,
            `${strong(copy.contact.call)}: ${link(fill(copy.contact.callValue, { minutes: CONTACT.booking.minutes }), CONTACT.booking.href)}`,
            `${strong(copy.contact.more)}: ${link(copy.contact.moreValue, anchorHref('feature-me', lang))}`
        ])
    ])
}

function contact(lang: Lang, sources: AgentSources): string {
    const copy = CONTACT_COPY[lang]
    const minutes = CONTACT.booking.minutes
    const SERVICE_TOPICS = ['ai-adoption', 'pkm-coaching', 'fractional-cto'] as const
    const topics = [
        ...DOORS.map((door) => ({ href: anchorHref(door.id, lang), ...copy.topics.doors[door.id] })),
        ...SERVICE_TOPICS.filter((id) => enabledService(id, sources.services) !== undefined).map((id) => ({
            href: sectionHref(id, lang),
            ...copy.topics.services[id]
        }))
    ]
    return blocks([
        `# ${text(copy.head.title)}`,
        text(copy.head.lead),
        `## ${text(copy.reach.emailTitle)}`,
        link(CONTACT.email, mail),
        text(copy.reach.emailText),
        `## ${text(copy.reach.callTitle)}`,
        text(fill(copy.reach.callText, { minutes })),
        link(fill(copy.reach.callButton, { minutes }), CONTACT.booking.href),
        `## ${text(copy.topics.title)}`,
        list(topics.map((topic) => `${link(topic.title, topic.href)}: ${text(topic.text)}`)),
        `${text(copy.support.text)} ${link(copy.support.button, pathOf('support', lang))}`
    ])
}

function support(lang: Lang, sources: AgentSources): string {
    const copy = SUPPORT_COPY[lang]
    const portal = openPortal(sources.portal)
    return blocks([
        `# ${text(copy.head.title)}`,
        text(copy.head.lead),
        ...SUPPORT.map((entry) =>
            [
                `## ${marked(text(entry.title[lang]), entry.confirmed, lang)}`,
                text(entry.tag[lang]),
                marked(text(entry.text[lang]), entry.confirmed, lang),
                entry.id === 'person' ? link(CONTACT.email, mail) : list(entry.links.map((item) => link(item.label[lang], item.href)))
            ]
                .filter((part) => part !== '')
                .join('\n\n')
        ),
        portal !== undefined && link(portal.text[lang], portal.href),
        `${text(copy.invoices.text)}\n\n${list([link(copy.invoices.terms, pathOf('terms', lang)), link(copy.invoices.legal, pathOf('legal', lang))])}`
    ])
}

function legal(lang: Lang): string {
    const copy = LEGAL_COPY[lang]
    const office = `${LEGAL.office.street}, ${LEGAL.office.postcode} ${LEGAL.office.city}, ${LEGAL.office.country[lang]}`
    const links = [
        { page: 'privacy', ...copy.more.privacy },
        { page: 'terms', ...copy.more.terms },
        { page: 'accessibility', ...copy.more.accessibility }
    ] as const
    return blocks([
        `# ${text(copy.head.title)}`,
        text(copy.head.lead),
        `## ${text(copy.identity.title)}`,
        list([
            `${strong(copy.identity.name)}: ${text(`${LEGAL.name} ${LEGAL.form}`)}`,
            `${strong(copy.identity.form)}: ${text(LEGAL.formLong[lang])}`,
            `${strong(copy.identity.office)}: ${text(office)}`,
            `${strong(copy.identity.companyNumber)}: ${text(LEGAL.companyNumber)}`,
            `${strong(copy.identity.vat)}: ${text(LEGAL.vatNumber)}`,
            `${strong(copy.identity.register)}: ${text(`${LEGAL.register.name} ${LEGAL.register.court}`)}`,
            `${strong(copy.identity.email)}: ${link(CONTACT.email, mail)}`
        ]),
        `## ${text(copy.more.title)}`,
        list(links.map((item) => `${link(item.title, pathOf(item.page, lang))}: ${text(item.text)}`))
    ])
}

/** A section of a prose page: its heading and its blocks, or nothing when every block is a `[NEED]` marker. */
function section(level: 2 | 3, title: string, parts: readonly (string | undefined)[]): string | undefined {
    const kept = parts.filter((part): part is string => part !== undefined && part !== '')
    return kept.length === 0 ? undefined : [`${'#'.repeat(level)} ${text(title)}`, ...kept].join('\n\n')
}

function privacy(lang: Lang): string {
    const copy = PRIVACY_COPY[lang]
    const email = link(CONTACT.email, mail)
    const cloudflare = link(copy.retention.cloudflare, PRIVACY_POLICY.cloudflarePolicy)
    return blocks([
        `# ${text(copy.head.title)}`,
        text(copy.head.lead),
        section(2, copy.responsible.title, [
            fillMd(copy.responsible.p1, { legal: link(copy.responsible.legal, pathOf('legal', lang)) }),
            fillMd(copy.responsible.p2, { email })
        ]),
        `## ${text(copy.collected.title)}`,
        section(3, copy.collected.newsletter.title, [text(copy.collected.newsletter.p1), text(copy.collected.newsletter.p2)]),
        section(3, copy.collected.analytics.title, [text(copy.collected.analytics.p1)]),
        section(3, copy.collected.logs.title, [text(copy.collected.logs.p1), text(copy.collected.logs.p2)]),
        section(3, copy.collected.not.title, [list(copy.collected.not.items.map(text))]),
        section(2, copy.purposes.title, [list(copy.purposes.items.map(text)), text(copy.purposes.basis.p1), text(copy.purposes.basis.p2)]),
        section(2, copy.processors.title, [list(copy.processors.items.map(text)), text(copy.processors.p1), text(copy.processors.p2)]),
        section(2, copy.retention.title, [list(copy.retention.items.map((item) => fillMd(item, { cloudflare }))), text(copy.retention.p1)]),
        section(2, copy.rights.title, [
            text(copy.rights.p1),
            list(copy.rights.items.map(text)),
            fillMd(copy.rights.p2, { email }),
            fillMd(copy.rights.p3, { authority: link(copy.rights.authority, PRIVACY_POLICY.authority[lang]) })
        ]),
        section(2, copy.changes.title, [
            fillMd(copy.changes.p1, { updated: text(formatDate(PRIVACY_POLICY.updated, lang, 'long')) }),
            text(copy.changes.p2)
        ])
    ])
}

function accessibility(lang: Lang): string {
    const copy = ACCESSIBILITY_COPY[lang]
    const email = link(CONTACT.email, mail)
    return blocks([
        `# ${text(copy.head.title)}`,
        text(copy.head.lead),
        section(2, copy.target.title, [text(copy.target.p1), text(copy.target.p2), list(copy.target.items.map(text))]),
        section(2, copy.scope.title, [text(copy.scope.p1), text(copy.scope.p2), text(copy.scope.p3), fillMd(copy.scope.p4, { email })]),
        section(2, copy.gaps.title, [text(copy.gaps.p1), text(copy.gaps.p2), text(copy.gaps.p3), text(copy.gaps.p4)]),
        section(2, copy.report.title, [fillMd(copy.report.p1, { email })]),
        section(2, copy.statement.title, [
            fillMd(copy.statement.p1, {
                statementDate: text(formatDate(ACCESSIBILITY_STATEMENT.written, lang, 'long')),
                checkDate: text(formatDate(ACCESSIBILITY_STATEMENT.checked, lang, 'long'))
            })
        ])
    ])
}

function terms(lang: Lang): string {
    const copy = TERMS_COPY[lang]
    const longDate = (date: string): string =>
        new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
            new Date(`${date}T00:00:00Z`)
        )
    return blocks([
        `# ${fillMd(copy.head.title, { name: text(TERMS_NAME) })}`,
        text(copy.head.lead),
        ...TERMS.map((version) => {
            const texts = version.current ? copy.current : copy.previous
            return [
                `## ${fillMd(texts.title, { name: text(TERMS_NAME), version: String(version.version) })} (${text(texts.tag)})`,
                text(fill(texts.text, { date: version.since === undefined ? '' : longDate(version.since) })),
                version.current
                    ? list([
                          link(fill(texts.link, { version: version.version }), version.file),
                          link(fill(copy.current.page, { version: version.version }), `${pathOf('terms', 'fr')}#version-2`)
                      ])
                    : link(fill(texts.link, { version: version.version }), version.file)
            ].join('\n\n')
        }),
        // The French page holds the full text of the current version (src/legal/terms-v2.ts).
        ...(lang === 'fr'
            ? [
                  `## ${text(fill(copy.text.title, { version: 2 }))}`,
                  text(fill(copy.text.lead, { version: 2 })),
                  TERMS_V2_HEADING.map((line) => text(line)).join('  \n'),
                  ...TERMS_V2_SECTIONS.map((section) =>
                      [`### ${String(section.number)}. ${text(section.title)}`, ...section.paragraphs.map((paragraph) => text(paragraph))].join(
                          '\n\n'
                      )
                  )
              ]
            : [])
    ])
}

/** The body of the Markdown form of a page, after its front matter. */
function body(id: PageId, lang: Lang, sources: AgentSources): string {
    switch (id) {
        case 'home':
            return home(lang, sources)
        case 'work-with-me':
            return workWithMe(lang, sources)
        case 'services':
            return services(lang, sources)
        case 'about':
            return about(lang, sources)
        case 'what-i-make':
            return whatIMake(lang, sources)
        case 'media-kit':
            return mediaKit(lang)
        case 'contact':
            return contact(lang, sources)
        case 'support':
            return support(lang, sources)
        case 'testimonials':
            return testimonials(lang)
        case 'legal':
            return legal(lang)
        case 'privacy':
            return privacy(lang)
        case 'accessibility':
            return accessibility(lang)
        case 'terms':
            return terms(lang)
    }
}

/** The Markdown form of a page in a language: a front matter (title, description, URLs), then the blocks of the page. */
export function pageMarkdown(id: PageId, lang: Lang, sources: AgentSources = DEFAULT_SOURCES): string {
    const meta = PAGES_COPY[lang][id]
    const other = otherLang(lang)
    const page = url(pathOf(id, lang))
    const head = frontMatter({
        title: `${meta.title} | ${SITE_NAME}`,
        description: meta.description,
        lang,
        url: page,
        markdown: url(markdownPath(pathOf(id, lang))),
        [`alternate_${other}`]: url(markdownPath(pathOf(id, other)))
    })
    return `${head}\n\n${body(id, lang, sources)}`
}
