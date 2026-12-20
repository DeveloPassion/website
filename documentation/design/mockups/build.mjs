// Builds the mockup pages: wraps each fragment of src/ in the shared shell.
// A fragment starts with one comment line: <!-- out: file.html; lang: en; nav: home; title: Page title -->
// Run: node build.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const here = new URL('.', import.meta.url)
const read = (p) => readFileSync(new URL(p, here), 'utf8')

const FLOWER = read('assets/favicon.svg').match(/<path fill="#3ecbcc" d="([^"]+)"/)[1]
const flower = `<svg viewBox="4 4 56 56" aria-hidden="true" focusable="false"><path d="${FLOWER}"/></svg>`

// The honeycomb around the symbol: outlined cells on the grid of the flower,
// lilac near, pink far, fading with the distance. No randomness.
function honeycomb() {
    const hex = 'M8.59 -1.12Q9.24 0 8.59 1.12L5.27 6.88Q4.62 8 3.33 8L-3.33 8Q-4.62 8 -5.27 6.88L-8.59 1.12Q-9.24 0 -8.59 -1.12L-5.27 -6.88Q-4.62 -8 -3.33 -8L3.33 -8Q4.62 -8 5.27 -6.88Z'
    const s = 0.66
    const dx = 18.03 * s
    const dy = 20 * s
    let cells = ''
    for (let i = -9; i <= 9; i++) {
        for (let j = -9; j <= 9; j++) {
            const x = i * dx
            const y = j * dy + (Math.abs(i) % 2 ? dy / 2 : 0)
            const d = Math.hypot(x, y)
            if (d < 53 || d > 98) continue
            const o = Math.max(0, 0.42 * (1 - (d - 53) / 45))
            if (o < 0.03) continue
            const far = d > 76
            const fill = (i * 7 + j * 13 + 100) % 5 === 0 ? o * 0.35 : 0
            cells += `<path d="${hex}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s})" stroke="var(--cell-${far ? 'far' : 'near'})" stroke-opacity="${o.toFixed(2)}" fill="var(--cell-${far ? 'far' : 'near'})" fill-opacity="${fill.toFixed(2)}"/>`
        }
    }
    return `<svg class="honeycomb" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false" stroke-width="0.9">${cells}</svg>`
}

const icon = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    sun: '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
}
const letter = (c) => `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="6" fill="none" stroke="currentColor" stroke-width="2"/><text x="12" y="16.5" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor" font-family="sans-serif">${c}</text></svg>`
const path = (view, d, line) => `<svg viewBox="${view}" ${line ? 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' : 'fill="currentColor"'} aria-hidden="true"><path d="${d}"/></svg>`
// Icons of GitHub, LinkedIn, YouTube, X and Bluesky: from the footer of the notes website.
// Mastodon, Threads and Obsidian: letter stand-ins in the mockup.
const profiles = [
    ['GitHub', 'https://github.com/dsebastien', path('0 0 24 24', 'M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22', true)],
    ['LinkedIn', 'https://www.linkedin.com/in/sebastiend', path('0 0 24 24', 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z')],
    ['YouTube', 'https://www.youtube.com/@dsebastien', path('0 0 24 24', 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z')],
    ['X', 'https://x.com/dsebastien', path('0 -2.5 24 24', 'M16.99 0h2.87l-6.27 7.17L21 18.6h-6.01l-4.55-5.93L5.03 18.6H2.17l6.71-7.66L1.76 0h6.16l4.11 5.39L16.99 0zm-1.04 16.74h1.59L6.92 1.9H5.22l10.73 14.84z')],
    ['Bluesky', 'https://bsky.app/profile/dsebastien.net', path('0 0 600 600', 'm135.72 44.03c66.496 49.921 138.02 151.14 164.28 205.46 26.262-54.316 97.782-155.54 164.28-205.46 47.98-36.021 125.72-63.892 125.72 24.795 0 17.712-10.155 148.79-16.111 170.07-20.703 73.984-96.144 92.854-163.25 81.433 117.3 19.964 147.14 86.092 82.697 152.22-122.39 125.59-175.91-31.511-189.63-71.766-2.514-7.3797-3.6904-10.832-3.7077-7.8964-0.0174-2.9357-1.1937 0.51669-3.7077 7.8964-13.714 40.255-67.233 197.36-189.63 71.766-64.444-66.128-34.605-132.26 82.697-152.22-67.108 11.421-142.55-7.4491-163.25-81.433-5.9562-21.282-16.111-152.36-16.111-170.07 0-88.687 77.742-60.816 125.72-24.795z')],
    ['Mastodon', 'https://pkm.social/@dsebastien', letter('M')],
    ['Threads', 'https://www.threads.net/@sebastienduboisbe', letter('@')],
    ['Obsidian', 'https://community.obsidian.md/users/dsebastien', letter('O')]
]

const L = {
    en: {
        home: 'index.html',
        skip: 'Skip to the content',
        nav: [['work', 'Work with me', 'work-with-me.html'], ['services', 'Services', 'services.html'], ['make', 'What I make', 'what-i-make.html'], ['about', 'About', 'about.html'], ['contact', 'Contact', 'contact.html']],
        support: ['Support', 'support.html'],
        search: 'Search',
        menu: 'Menu',
        theme: 'Theme',
        toLight: 'Switch to the light mode',
        toDark: 'Switch to the dark mode',
        langLabel: 'Language',
        footerLine: 'The company of Sébastien Dubois: AI adoption, knowledge management, and the Knowii family of products.',
        newsletter: ['Get my newsletter', 'you@example.com', 'Subscribe', 'More than 2,000 people get it by email. No spam.'],
        groups: [
            ['This site', [['Work with me', 'work-with-me.html'], ['Services', 'services.html'], ['What I make', 'what-i-make.html'], ['About', 'about.html'], ['Media kit', 'media-kit.html'], ['Contact', 'contact.html']]],
            ['Customers', [['Support', 'support.html'], ['Terms', 'terms.html'], ['Learning paths', 'https://learn.knowii.net'], ['Store', 'https://www.store.dsebastien.net']]],
            ['Company', [['Legal', 'legal.html'], ['Privacy policy', 'privacy.html'], ['Accessibility', 'accessibility.html'], ['For AI agents', '#']]],
            ['Elsewhere', [['dsebastien.net', 'https://www.dsebastien.net'], ['What I do now', 'https://www.dsebastien.net/now/'], ['Sponsor my open source work', 'https://github.com/sponsors/dsebastien']]]
        ],
        palette: ['Search pages, products and links', 'results', 'to move', 'to open', 'to close'],
        groupsPalette: ['Pages', 'Work with me', 'What I make', 'Actions'],
        families: ['Products', 'Free resources', 'Courses', 'Books', 'Sites', 'Newsletter', 'Community', 'Plugins', 'Open source'],
        actions: [['Write to me', 'mailto:sebastien@developassion.be', 'sebastien@developassion.be'], ['Book a call', 'https://calendly.com/developassion/60-minute-meeting', '60 minutes'], ['Lire ce site en français', 'fr.html', 'FR']],
        doors: [['Feature me', 'work-with-me.html#feature-me'], ['Sponsor me or make a deal', 'work-with-me.html#sponsor-or-deal'], ['Partner with me', 'work-with-me.html#partner']]
    },
    fr: {
        home: 'fr.html',
        skip: 'Aller au contenu',
        nav: [['work', 'Travailler avec moi', 'work-with-me.html'], ['services', 'Services', 'services.html'], ['make', 'Ce que je crée', 'what-i-make.html'], ['about', 'À propos', 'about.html'], ['contact', 'Contact', 'contact.html']],
        support: ['Assistance', 'support.html'],
        search: 'Rechercher',
        menu: 'Menu',
        theme: 'Thème',
        toLight: 'Passer en mode clair',
        toDark: 'Passer en mode sombre',
        langLabel: 'Langue',
        footerLine: "L'entreprise de Sébastien Dubois : adoption de l'IA, gestion des connaissances et la famille de produits Knowii.",
        newsletter: ['Recevoir ma newsletter (en anglais)', 'vous@exemple.com', "S'abonner", 'Plus de 2 000 personnes la reçoivent par e-mail. Pas de spam.'],
        groups: [
            ['Ce site', [['Travailler avec moi', 'work-with-me.html'], ['Services', 'services.html'], ['Ce que je crée', 'what-i-make.html'], ['À propos', 'about.html'], ['Kit presse', 'media-kit.html'], ['Contact', 'contact.html']]],
            ['Clients', [['Assistance', 'support.html'], ['Conditions générales', 'terms.html'], ["Parcours d'apprentissage", 'https://learn.knowii.net'], ['Boutique', 'https://www.store.dsebastien.net']]],
            ['Entreprise', [['Mentions légales', 'legal.html'], ['Politique de confidentialité', 'privacy.html'], ['Accessibilité', 'accessibility.html'], ['Pour les agents IA', '#']]],
            ['Ailleurs', [['dsebastien.net', 'https://www.dsebastien.net'], ['Ce que je fais en ce moment', 'https://www.dsebastien.net/now/'], ['Soutenir mon travail open source', 'https://github.com/sponsors/dsebastien']]]
        ],
        palette: ['Rechercher des pages, des produits et des liens', 'résultats', 'pour naviguer', 'pour ouvrir', 'pour fermer'],
        groupsPalette: ['Pages', 'Travailler avec moi', 'Ce que je crée', 'Actions'],
        families: ['Produits', 'Ressources gratuites', 'Formations', 'Livres', 'Sites', 'Newsletter', 'Communauté', 'Plugins', 'Open source'],
        actions: [["M'écrire", 'mailto:sebastien@developassion.be', 'sebastien@developassion.be'], ['Réserver un appel', 'https://calendly.com/developassion/60-minute-meeting', '60 minutes'], ['Read this site in English', 'index.html', 'EN']],
        doors: [["M'inviter", 'work-with-me.html#feature-me'], ['Me sponsoriser ou proposer un partenariat', 'work-with-me.html#sponsor-or-deal'], ['Collaborer avec moi', 'work-with-me.html#partner']]
    }
}

function shell(meta, body) {
    const t = L[meta.lang]
    const other = meta.lang === 'en' ? 'fr' : 'en'
    const otherHref = meta.alt ?? L[other].home
    const cur = (id) => (meta.nav === id ? ' aria-current="page"' : '')
    const lang = (cls) => `<span class="lang ${cls}" role="group" aria-label="${t.langLabel}">${meta.lang === 'en' ? '<span aria-current="true" lang="en">EN</span>' : `<a href="${otherHref}" lang="en" hreflang="en">EN</a>`}${meta.lang === 'fr' ? '<span aria-current="true" lang="fr">FR</span>' : `<a href="${otherHref}" lang="fr" hreflang="fr">FR</a>`}</span>`
    const design = (cls) => `<label class="${cls}"><span class="sr-only">${t.theme}</span><select class="design-select" data-design-select><option value="aurora">Aurora</option><option value="signal">Signal</option></select></label>`
    const mode = (cls) => `<button class="button-quiet button-icon ${cls}" type="button" data-mode-switch data-to-light="${t.toLight}" data-to-dark="${t.toDark}">${icon.sun}${icon.moon}</button>`
    const paletteData = [
        ...t.nav.map(([, name, href]) => ({ group: t.groupsPalette[0], name, href })),
        { group: t.groupsPalette[0], name: t.groups[0][1][4][0], href: 'media-kit.html' },
        { group: t.groupsPalette[0], name: t.support[0], href: t.support[1] },
        ...t.groups[2][1].slice(0, 3).map(([name, href]) => ({ group: t.groupsPalette[0], name, href })),
        ...t.doors.map(([name, href]) => ({ group: t.groupsPalette[1], name, href })),
        ...t.families.map((name, i) => ({ group: t.groupsPalette[2], name, href: `what-i-make.html#family-${i + 1}` })),
        ...t.actions.map(([name, href, hint]) => ({ group: t.groupsPalette[3], name, href, hint }))
    ]
    return `<!doctype html>
<html lang="${meta.lang}" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${meta.title} | DeveloPassion</title>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="site.css">
<link rel="stylesheet" href="pages-a.css">
<link rel="stylesheet" href="pages-b.css">
<script src="site.js"></script>
</head>
<body>
<a class="skip-link" href="#content">${t.skip}</a>
<header class="site-header">
    <div class="header-row">
        <a class="brand" href="${t.home}">${flower}<span class="display">DeveloPassion</span></a>
        <nav class="nav" aria-label="Main"><ul>${t.nav.map(([id, name, href]) => `<li><a href="${href}"${cur(id)}>${name}</a></li>`).join('')}</ul></nav>
        <div class="controls">
            <a class="support-link desktop" href="${t.support[1]}"${cur('support')}>${t.support[0]}</a>
            ${lang('desktop')}
            ${design('desktop')}
            ${mode('desktop')}
            <button class="button-quiet" type="button" data-palette-open>${icon.search}<span class="sr-only desktop-label">${t.search}</span><span class="kbd desktop" aria-hidden="true">Ctrl K</span></button>
            <button class="button-quiet button-icon phone" type="button" data-menu-button aria-expanded="false" aria-controls="menu-panel" aria-label="${t.menu}">${icon.menu}</button>
        </div>
    </div>
    <div class="menu-panel" id="menu-panel" data-menu-panel hidden>
        <nav aria-label="${t.menu}">${t.nav.map(([id, name, href]) => `<a class="menu-item" href="${href}"${cur(id)}>${name}</a>`).join('')}<a class="menu-item" href="${t.support[1]}"${cur('support')}>${t.support[0]}</a></nav>
        <div class="menu-tools">${lang('')}${design('')}${mode('')}</div>
    </div>
</header>
<main id="content">
${body.replaceAll('<!--HONEYCOMB-->', honeycomb())}
</main>
<footer class="site-footer">
    <div class="wrap">
        <div class="footer-top">
            <div class="footer-brand">
                <img class="footer-logo only-dark" src="assets/developassion-logo-slogan-on-dark.svg" width="328" height="68" alt="DeveloPassion. Passion makes all the difference.">
                <img class="footer-logo only-light" src="assets/developassion-logo-slogan-on-light.svg" width="328" height="68" alt="DeveloPassion. Passion makes all the difference.">
                <p>${t.footerLine}</p>
                <form class="newsletter" action="#" onsubmit="return false">
                    <label for="nl-email">${t.newsletter[0]}</label>
                    <div class="row"><input class="field" id="nl-email" type="email" autocomplete="email" placeholder="${t.newsletter[1]}"><button class="button" type="submit">${t.newsletter[2]}</button></div>
                    <p class="hint">${t.newsletter[3]}</p>
                </form>
                <ul class="profiles">${profiles.map(([name, href, svg]) => `<li><a class="footer-link" href="${href}" aria-label="${name}" title="${name}">${svg}</a></li>`).join('')}</ul>
            </div>
            <nav class="footer-groups" aria-label="Footer">${t.groups.map(([title, links]) => `<div><h2>${title}</h2><ul>${links.map(([name, href]) => `<li><a class="footer-link" href="${href}">${name}</a></li>`).join('')}</ul></div>`).join('')}</nav>
        </div>
        <div class="footer-bottom">
            <p>© 2026 DeveloPassion SRL · BE 0717 561 755 · Binche, ${meta.lang === 'fr' ? 'Belgique' : 'Belgium'}</p>
            <p><a class="footer-link" href="mailto:sebastien@developassion.be">sebastien@developassion.be</a></p>
        </div>
    </div>
</footer>
<dialog class="palette" data-palette aria-label="${t.search}">
    <input type="text" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-autocomplete="list" placeholder="${t.palette[0]}" aria-label="${t.palette[0]}">
    <div class="palette-list" id="palette-list" role="listbox" aria-label="${t.search}"></div>
    <div class="palette-foot"><span role="status" aria-live="polite" data-label="${t.palette[1]}"></span><span><span class="kbd">↑↓</span> ${t.palette[2]}</span><span><span class="kbd">Enter</span> ${t.palette[3]}</span><span><span class="kbd">Esc</span> ${t.palette[4]}</span></div>
</dialog>
<script type="application/json" id="palette-data">${JSON.stringify(paletteData)}</script>
</body>
</html>
`
}

const built = []
for (const file of readdirSync(new URL('src/', here)).filter((f) => f.endsWith('.html'))) {
    const source = read('src/' + file)
    const head = source.match(/^<!--(.*?)-->/s)
    if (!head) throw new Error(`${file}: no meta comment`)
    const meta = Object.fromEntries(head[1].split(';').map((part) => part.split(':').map((s) => s.trim())).map(([k, ...v]) => [k, v.join(':')]))
    writeFileSync(new URL(meta.out, here), shell(meta, source.slice(head[0].length)))
    built.push(meta.out)
}
console.log('built: ' + built.join(', '))
