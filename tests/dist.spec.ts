// Tests of the built site (`dist/`): run them after `bun run build`, with
// `bun run test:dist`. `bun run test` leaves them out, as the build comes after it.

import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ROUTES } from '../src/i18n/routes.ts'
import { analyticsOrigin, inlineScripts, scriptHash } from '../src/integrations/security-headers.ts'
import { headScript } from '../src/lib/theme.ts'
import { UI } from '../src/i18n/ui.ts'
import { longestMessage, MESSAGE_KEYS } from '../src/newsletter/form.ts'
import { SITE_ORIGIN } from '../src/site.ts'

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))

if (!existsSync(join(DIST, 'index.html'))) {
    throw new Error('No built site in dist/: run `bun run build` first')
}

/** The built HTML files, as site paths (`/about/index.html`). */
const HTML_FILES = readdirSync(DIST, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.html'))
    .map((file) => `/${file.split(sep).join('/')}`)
    .sort()

const read = (path: string): string => readFileSync(join(DIST, path), 'utf8')

// The origin of the analytics proxy of the build: run the test with the
// environment of the build (`ANALYTICS_ORIGIN` set or not, as for the build).
const ANALYTICS = analyticsOrigin(process.env['ANALYTICS_ORIGIN'])

describe('content security policy', () => {
    const headers = read('/_headers')
    const policy = /^\s*Content-Security-Policy:\s*(.+)$/mu.exec(headers)?.[1] ?? ''
    const directive = (name: string): string[] =>
        policy
            .split(';')
            .map((part) => part.trim().split(/\s+/u))
            .find(([key]) => key === name)
            ?.slice(1) ?? []

    // The text of the head script comes from `headScript` (`src/lib/theme.ts`);
    // the functions in it are written out by the runtime of the build, so the
    // test reads the built text instead of comparing it with this runtime's.
    const headScripts = new Set(HTML_FILES.flatMap((file) => inlineScripts(read(file))))
    const [builtHeadScript = ''] = headScripts

    test('every page holds one inline script: the head script', () => {
        for (const file of HTML_FILES) {
            expect(inlineScripts(read(file)), file).toHaveLength(1)
        }
        expect(headScripts.size).toBe(1)
        expect(builtHeadScript).toContain('prefers-color-scheme: light')
        expect(headScript).toContain('prefers-color-scheme: light')
    })

    test('the hash of the head script in _headers matches the built script', () => {
        const hashes = directive('script-src').filter((source) => source.startsWith("'sha256-"))
        expect(hashes).toEqual([scriptHash(builtHeadScript)])
    })

    test('_headers has no mark left and sets the security headers', () => {
        expect(headers.split('\n').filter((line) => !line.trimStart().startsWith('#')).join('\n')).not.toMatch(/\{[\w-]+\}/u)
        for (const name of [
            'X-Content-Type-Options: nosniff',
            'Referrer-Policy:',
            'Permissions-Policy:',
            'Strict-Transport-Security:',
            'X-Frame-Options: DENY'
        ]) {
            expect(headers).toContain(name)
        }
        expect(directive('frame-ancestors')).toEqual(["'none'"])
        expect(directive('style-src')).toEqual(["'self'"])
        expect(directive('form-action')).toContain('https://www.dsebastien.net')
    })

    test('the analytics origin of the build, and only it, is in script-src and connect-src', () => {
        const others = (sources: string[]): string[] =>
            sources.filter((source) => /^https:/u.test(source) && source !== 'https://www.dsebastien.net')
        expect(others(directive('script-src'))).toEqual(ANALYTICS === '' ? [] : [ANALYTICS])
        expect(others(directive('connect-src'))).toEqual(ANALYTICS === '' ? [] : [ANALYTICS])
        expect(directive('script-src')).not.toContain('https://www.dsebastien.net')
    })

    test('the newsletter form calls the members API of dsebastien.net, and opens its newsletter page without JavaScript', () => {
        expect(directive('connect-src')).toContain('https://www.dsebastien.net')
        const forms = tags(read('/index.html'), 'form').filter((form) => 'data-newsletter' in form)
        expect(forms.map((form) => [form['action'], form['method']])).toEqual([['https://www.dsebastien.net/newsletter/', 'get']])
        // The field has no name: without JavaScript the address never goes into an address bar.
        const field = tags(read('/index.html'), 'input').find((input) => input['id'] === 'newsletter-email')
        expect(field?.['name']).toBeUndefined()
    })

    test('no inline style, no style attribute and no event handler attribute', () => {
        for (const file of HTML_FILES) {
            const html = read(file)
            expect(html, file).not.toMatch(/<style\b/iu)
            expect(html, file).not.toMatch(/\sstyle\s*=/iu)
            expect(html, file).not.toMatch(/<[a-z][^>]*\son[a-z]+\s*=/iu)
        }
    })
})

/** The attributes of the tags of a name: `[{ rel: 'canonical', href: '/' }]`. */
function tags(html: string, name: string): Record<string, string>[] {
    return [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, 'giu'))].map(([, attributes = '']) =>
        Object.fromEntries(
            [...attributes.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/gu)].map(
                ([, key = '', double, single, bare]) => [key.toLowerCase(), double ?? single ?? bare ?? '']
            )
        )
    )
}

/** The built file of a site path: `/about/` is `/about/index.html`. */
function fileOf(path: string): string {
    return path.endsWith('/') ? `${path}index.html` : path
}

/** The ids of a built page. */
function idsOf(html: string): Set<string> {
    return new Set([...html.matchAll(/\sid\s*=\s*"([^"]+)"/gu)].map(([, id = '']) => id))
}

const PAGES = ROUTES.flatMap((route) =>
    (['en', 'fr'] as const).map((lang) => ({ route, lang, path: route[lang], file: fileOf(route[lang]) }))
)

describe('pages', () => {
    test('every page of the route table is built, and both not found pages', () => {
        for (const page of PAGES) {
            expect(HTML_FILES, page.path).toContain(page.file)
        }
        expect(HTML_FILES).toContain('/404.html')
        expect(HTML_FILES).toContain('/fr/404.html')
    })

    test.each(PAGES.map((page) => [page.path, page] as const))('%s: one h1, its language, canonical and hreflang on the apex host', (_path, page) => {
        const html = read(page.file)
        expect(html.match(/<h1\b/giu)?.length).toBe(1)
        expect(tags(html, 'html')[0]?.['lang']).toBe(page.lang)
        const links = tags(html, 'link')
        expect(links.filter((link) => link['rel'] === 'canonical').map((link) => link['href'])).toEqual([`${SITE_ORIGIN}${page.path}`])
        const alternates = Object.fromEntries(
            links.filter((link) => link['rel'] === 'alternate' && link['hreflang'] !== undefined).map((link) => [link['hreflang'], link['href']])
        )
        expect(alternates).toEqual({
            en: `${SITE_ORIGIN}${page.route.en}`,
            fr: `${SITE_ORIGIN}${page.route.fr}`,
            'x-default': `${SITE_ORIGIN}${page.route.en}`
        })
    })

    test.each(PAGES.map((page) => [page.path, page] as const))('%s: the language switcher points to the pair of the page', (_path, page) => {
        const other = page.lang === 'en' ? 'fr' : 'en'
        const switchers = tags(read(page.file), 'a').filter((a) => a['hreflang'] !== undefined && a['class'] === undefined)
        expect(switchers.length).toBeGreaterThan(0)
        for (const link of switchers) {
            expect(link['hreflang']).toBe(other)
            expect(link['href']).toBe(page.route[other])
        }
    })

    test.each(PAGES.map((page) => [page.path, page] as const))(
        '%s: the name of the search button holds the text it shows (WCAG 2.5.3)',
        (_path, page) => {
            const html = read(page.file)
            const button = /<button\b[^>]*data-palette-open[^>]*>([\s\S]*?)<\/button>/u.exec(html)
            expect(button).not.toBeNull()
            const [whole = '', inner = ''] = button ?? []
            // No aria-label: it would replace the visible shortcut in the name.
            expect(whole.slice(0, whole.indexOf('>'))).not.toMatch(/\saria-label\s*=/u)
            // The label is in the text, and the shortcut is not hidden from the name.
            expect(inner).toMatch(/<span class="sr-only">[^<]+<\/span>/u)
            expect(inner).toMatch(/class="kbd[^"]*"/u)
            expect(inner).not.toMatch(/aria-hidden="true"[^>]*data-shortcut-apple|data-shortcut-apple[^>]*aria-hidden="true"/u)
        }
    )

    test.each([
        ['/404.html', 'en'],
        ['/fr/404.html', 'fr']
    ] as const)('%s: one h1, its language, no index', (file, lang) => {
        const html = read(file)
        expect(html.match(/<h1\b/giu)?.length).toBe(1)
        expect(tags(html, 'html')[0]?.['lang']).toBe(lang)
        expect(tags(html, 'meta').some((meta) => meta['name'] === 'robots' && meta['content'] === 'noindex')).toBe(true)
    })
})

describe('the legal pages', () => {
    const LEGAL_PAGES = PAGES.filter((page) => ['legal', 'privacy', 'accessibility'].includes(page.route.id))
    const page = (id: string, lang: 'en' | 'fr'): string => {
        const found = LEGAL_PAGES.find((entry) => entry.route.id === id && entry.lang === lang)
        if (found === undefined) throw new Error(`No page ${id} in ${lang}`)
        return read(found.file)
    }
    /** The visible text of a page: no script, no tag, the entities of the build decoded, white space collapsed. */
    const textOf = (html: string): string =>
        html
            .replace(/<script\b[\s\S]*?<\/script>/gu, '')
            .replace(/<[^>]+>/gu, ' ')
            .replace(/&#39;/gu, "'")
            .replace(/&quot;/gu, '"')
            .replace(/&amp;/gu, '&')
            .replace(/[ \t\n]+/gu, ' ')

    test('the six pages are built', () => {
        expect(LEGAL_PAGES).toHaveLength(6)
    })

    test.each(LEGAL_PAGES.map((entry) => [entry.path, entry] as const))(
        '%s and its Markdown form: no [NEED] marker, no mark, no raw Markdown link, no empty paragraph',
        (_path, entry) => {
            const html = read(entry.file)
            const markdown = read(`${entry.path}index.md`)
            for (const body of [textOf(html), markdown]) {
                expect(body).not.toContain('[NEED')
                expect(body).not.toMatch(/\{\w+\}/u)
            }
            // The main content: the footer has an empty live region on purpose (the status of the newsletter form).
            const main = /<main\b[\s\S]*<\/main>/u.exec(html)?.[0] ?? ''
            expect(main).not.toBe('')
            expect(main).not.toContain('class="need"')
            expect(textOf(main)).not.toContain('](')
            expect(main).not.toMatch(/<p\b[^>]*>\s*<\/p>/u)
        }
    )

    test('no page and no Markdown file keeps a date mark of the policies', () => {
        const files = readdirSync(DIST, { recursive: true, encoding: 'utf8' })
            .filter((file) => /\.(?:html|md)$/u.test(file) || file.endsWith('llms.txt'))
            .map((file) => `/${file.split(sep).join('/')}`)
        for (const file of files) {
            expect(read(file), file).not.toMatch(/\{(?:updated|statementDate|checkDate)\}/u)
        }
    })

    test('the Legal page names the court of the register in both languages', () => {
        expect(textOf(page('legal', 'en'))).toContain('Register of legal persons RPM Hainaut, division Charleroi')
        expect(textOf(page('legal', 'fr'))).toContain('Registre des personnes morales RPM Hainaut, division Charleroi')
        // The official name is French: on the English page it says so.
        expect(page('legal', 'en')).toContain('<span lang="fr">Hainaut, division Charleroi</span>')
        expect(page('legal', 'fr')).not.toContain('<span lang="fr">')
    })

    test('the Privacy policy shows its lists, its links to other sites and the date of its last update', () => {
        const en = page('privacy', 'en')
        const fr = page('privacy', 'fr')
        for (const html of [en, fr]) {
            expect(html.match(/<li>/gu)?.length).toBeGreaterThanOrEqual(3 + 3 + 3 + 3 + 7)
            expect(tags(html, 'a').map((a) => a['href'])).toContain('https://www.cloudflare.com/privacypolicy/')
        }
        expect(tags(en, 'a').map((a) => a['href'])).toContain('https://www.dataprotectionauthority.be/')
        expect(tags(fr, 'a').map((a) => a['href'])).toContain('https://www.autoriteprotectiondonnees.be/')
        expect(textOf(en)).toContain('Last update: 20 December 2026.')
        expect(textOf(fr)).toContain('Dernière mise à jour\u202F: 20 décembre 2026.')
    })

    test('the Accessibility statement shows its two dates', () => {
        expect(textOf(page('accessibility', 'en'))).toContain(
            'I wrote this statement on 18 December 2026. The last check of the site was on 18 December 2026.'
        )
        expect(textOf(page('accessibility', 'fr'))).toContain(
            "J'ai rédigé cette déclaration le 18 décembre 2026. La dernière vérification du site date du 18 décembre 2026."
        )
    })
})

describe('no other host for fonts, styles and scripts', () => {
    const external = (url: string | undefined): boolean => url !== undefined && /^(?:[a-z]+:)?\/\//iu.test(url) && !url.startsWith(SITE_ORIGIN)
    /** The one other host allowed for a script: the analytics proxy of the build, on every page, or on none. */
    const analyticsScript = (url: string | undefined): boolean => ANALYTICS !== '' && url !== undefined && URL.canParse(url) && new URL(url).origin === ANALYTICS

    test('the analytics tag: on every page when the build has an analytics origin, on none without', () => {
        for (const file of HTML_FILES) {
            const scripts = tags(read(file), 'script').filter((script) => script['data-api'] !== undefined)
            if (ANALYTICS === '') {
                expect(scripts, file).toEqual([])
            } else {
                expect(scripts.length, file).toBe(1)
                expect(new URL(scripts[0]?.['src'] ?? '').origin, file).toBe(ANALYTICS)
                expect(new URL(scripts[0]?.['data-api'] ?? '').origin, file).toBe(ANALYTICS)
            }
        }
    })

    test('the pages load their scripts, styles, fonts and icons from the site', () => {
        for (const file of HTML_FILES) {
            const html = read(file)
            for (const script of tags(html, 'script')) {
                if (analyticsScript(script['src'])) continue
                expect(external(script['src']), `${file}: ${String(script['src'])}`).toBe(false)
            }
            for (const link of tags(html, 'link').filter((tag) => tag['rel'] !== 'canonical' && tag['rel'] !== 'alternate')) {
                expect(external(link['href']), `${file}: ${String(link['href'])}`).toBe(false)
            }
        }
    })

    test('the style sheets and scripts of the build import nothing from another host', () => {
        const assets = readdirSync(join(DIST, '_astro')).filter((file) => /\.(?:css|js)$/u.test(file))
        expect(assets.length).toBeGreaterThan(0)
        for (const asset of assets) {
            const text = readFileSync(join(DIST, '_astro', asset), 'utf8')
            const urls = [
                ...[...text.matchAll(/url\(\s*["']?([^"')]+)/gu)].map(([, url = '']) => url),
                ...[...text.matchAll(/@import\s+(?:url\()?["']([^"']+)/gu)].map(([, url = '']) => url),
                ...[...text.matchAll(/\bimport\s*\(\s*["']([^"']+)/gu)].map(([, url = '']) => url),
                ...[...text.matchAll(/\bfrom\s*["']([^"']+)/gu)].map(([, url = '']) => url)
            ]
            for (const url of urls) {
                expect(external(url), `${asset}: ${url}`).toBe(false)
            }
        }
    })
})

describe('internal links', () => {
    test('every internal href leads to a built file, and every fragment to an id of its page', () => {
        const broken: string[] = []
        for (const file of HTML_FILES) {
            const html = read(file)
            const base = new URL(file.replace(/index\.html$/u, ''), SITE_ORIGIN)
            for (const tag of [...tags(html, 'a'), ...tags(html, 'link'), ...tags(html, 'area')]) {
                const href = tag['href']
                if (href === undefined || href === '' || /^(?:mailto|tel|data|javascript):/iu.test(href)) continue
                const url = new URL(href, base)
                if (url.origin !== SITE_ORIGIN) continue
                const target = url.pathname === base.pathname && href.startsWith('#') ? file : fileOf(decodeURIComponent(url.pathname))
                if (!existsSync(join(DIST, target))) {
                    broken.push(`${file}: ${href} (no ${target})`)
                    continue
                }
                const fragment = decodeURIComponent(url.hash.slice(1))
                if (fragment !== '' && target.endsWith('.html') && !idsOf(read(target)).has(fragment)) {
                    broken.push(`${file}: ${href} (no id "${fragment}" in ${target})`)
                }
            }
        }
        expect(broken).toEqual([])
    })
})

describe('security.txt', () => {
    // The build date: the time the build wrote the home page.
    const built = statSync(join(DIST, 'index.html')).mtime
    const expires = new Date(/^Expires: (.+)$/mu.exec(read('/.well-known/security.txt'))?.[1] ?? '')
    const DAY = 24 * 60 * 60 * 1000

    test('Expires is later than the build date, and less than a year after it', () => {
        expect(expires.getTime()).toBeGreaterThan(built.getTime())
        expect(expires.getTime() - built.getTime()).toBeLessThan(366 * DAY)
        const left = Math.floor((expires.getTime() - built.getTime()) / DAY)
        if (left < 60) {
            console.warn(`security.txt expires in ${String(left)} days (${expires.toISOString()}): set a new Expires date.`)
        }
    })
})

describe('files for agents', () => {
    test.each(PAGES.map((page) => [page.path, page] as const))('%s: its Markdown form is built and declared, with structured data and the Open Graph image', (_path, page) => {
        const html = read(page.file)
        const markdown = tags(html, 'link').filter((link) => link['rel'] === 'alternate' && link['type'] === 'text/markdown')
        expect(markdown.map((link) => link['href'])).toEqual([`${SITE_ORIGIN}${page.path}index.md`])
        expect(existsSync(join(DIST, `${page.path}index.md`))).toBe(true)
        expect(read(`${page.path}index.md`)).toContain(`url: "${SITE_ORIGIN}${page.path}"`)
        const blocks = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gu)].map(([, body = '']) => body)
        expect(blocks).toHaveLength(1)
        expect(JSON.stringify(JSON.parse(blocks[0] ?? '{}'))).toContain(`"@id":"${SITE_ORIGIN}/#organization"`)
        const meta = Object.fromEntries(
            tags(html, 'meta')
                .filter((tag) => tag['property'] !== undefined || tag['name'] !== undefined)
                .map((tag) => [tag['property'] ?? tag['name'], tag['content']])
        )
        expect(meta['og:image']).toBe(`${SITE_ORIGIN}/images/developassion-open-graph-1200x630.png`)
        expect(meta['og:image:width']).toBe('1200')
        expect(meta['og:image:height']).toBe('630')
        expect(meta['og:image:alt']?.length).toBeGreaterThan(10)
        expect(meta['twitter:card']).toBe('summary_large_image')
        expect(existsSync(join(DIST, 'images', 'developassion-open-graph-1200x630.png'))).toBe(true)
    })

    test('robots.txt, sitemap.xml, llms.txt, the API catalog, the server card and the AI catalog are built', () => {
        expect(read('/robots.txt')).toContain('Content-Signal: search=yes, ai-input=yes, ai-train=yes')
        expect(read('/robots.txt')).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`)
        expect(read('/sitemap.xml').match(/<url>/gu)?.length).toBe(PAGES.length)
        expect(read('/llms.txt').startsWith('# DeveloPassion')).toBe(true)
        const catalog = JSON.parse(read('/.well-known/api-catalog')) as { linkset: { anchor: string }[] }
        expect(catalog.linkset.map((entry) => entry.anchor)).toContain(`${SITE_ORIGIN}/mcp`)
        for (const path of ['/mcp/server-card', '/.well-known/mcp/server-card.json']) {
            expect((JSON.parse(read(path)) as { serverInfo: { name: string } }).serverInfo.name).toBe('be.developassion/site')
        }
        expect((JSON.parse(read('/.well-known/ai-catalog.json')) as { entries: unknown[] }).entries.length).toBeGreaterThan(0)
    })

    test('no page, no Markdown file and no llms.txt keeps a mark of the public notes', () => {
        const files = readdirSync(DIST, { recursive: true, encoding: 'utf8' })
            .filter((file) => /\.(?:html|md)$/u.test(file) || file.endsWith('llms.txt'))
            .map((file) => `/${file.split(sep).join('/')}`)
        expect(files).toContain('/llms.txt')
        expect(files).toContain('/index.md')
        for (const file of files) {
            expect(read(file), file).not.toContain('{publicNotes')
        }
    })

    test('the Support page names no customer portal while it is closed, and keeps no empty block', () => {
        for (const page of PAGES.filter((entry) => entry.route.id === 'support')) {
            const html = read(page.file)
            const main = /<main\b[\s\S]*<\/main>/u.exec(html)?.[0] ?? ''
            expect(main, page.path).not.toContain('my.knowii.net')
            expect(main, page.path).not.toMatch(/Coming soon|Bientôt|portal-note/u)
            expect(main, page.path).not.toMatch(/<(p|section|h2|div)\b[^>]*>\s*<\/\1>/u)
            expect(read(`${page.path}index.md`), page.path).not.toContain('my.knowii.net')
        }
    })

    test.each([
        ['/index.html', 'en'],
        ['/fr/index.html', 'fr']
    ] as const)('%s: the newsletter messages are no text before a submit, and the cell holds the longest one in data-longest', (file, lang) => {
        const html = read(file)
        const decode = (value: string): string => value.replace(/&#39;/gu, "'").replace(/&quot;/gu, '"').replace(/&amp;/gu, '&')
        const visible = decode(html.replace(/<script\b[\s\S]*?<\/script>/gu, '').replace(/<[^>]+>/gu, ' '))
        const labels = UI[lang].footer.newsletter
        for (const key of MESSAGE_KEYS) {
            expect(visible.split(labels[key]).length - 1, `${lang} ${key}`).toBe(0)
        }
        const cells = tags(html, 'div').filter((div) => div['class'] === 'newsletter-note')
        expect(cells.map((cell) => decode(cell['data-longest'] ?? ''))).toEqual([longestMessage(labels)])
    })

    test('the footer links to llms.txt on every page', () => {
        for (const page of PAGES) {
            expect(tags(read(page.file), 'a').some((a) => a['href'] === '/llms.txt'), page.path).toBe(true)
        }
    })
})

describe('testimonials', () => {
    test('both pages are built, with one h1, the quotes marked as English on the French page, and a Markdown form', () => {
        for (const path of ['/testimonials/', '/fr/temoignages/']) {
            const html = read(`${path}index.html`)
            expect(html.match(/<h1\b/gu)).toHaveLength(1)
            expect(html).toContain('class="quote"')
            expect(read(`${path}index.md`)).toContain('> ')
        }
        expect(read('/fr/temoignages/index.html')).toContain('<blockquote lang="en"')
        expect(read('/testimonials/index.html')).not.toContain('<blockquote lang=')
    })

    test('the home page shows three slots, the first quote of each visible, and links to the page and the footer', () => {
        for (const [home, page] of [['/index.html', '/testimonials/'], ['/fr/index.html', '/fr/temoignages/']] as const) {
            const html = read(home)
            expect(html.match(/data-slot/gu)).toHaveLength(3)
            expect(html).toContain(`href="${page}"`)
            const quotes = html.match(/<figure class="quote" data-quote[^>]*>/gu) ?? []
            expect(quotes.filter((quote) => !quote.includes('data-off'))).toHaveLength(3)
        }
    })

    test('the sitemap lists both pages', () => {
        const sitemap = read('/sitemap.xml')
        expect(sitemap).toContain('/testimonials/')
        expect(sitemap).toContain('/fr/temoignages/')
    })
})
