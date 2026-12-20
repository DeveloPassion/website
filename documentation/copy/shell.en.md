# Shell (English)

Shared parts of every English page: header, phone menu, footer, command palette. Source: `documentation/design/mockups/build.mjs` (object `L.en`) and the hard-coded strings of its `shell()` function. The labels are the same in `shell.fr.md`.

Conventions: a line marked "(not in the mockup)" is a string that the build needs but the mockup does not show. A line marked "(data)" comes from a data file at build time; the value here is the one of the mockup.

## Document

- page.title-suffix: | DeveloPassion
- skip-link: Skip to content

## Header

- header.brand.name: DeveloPassion
- header.nav.aria-label: Main
- header.nav.work: Work with me
- header.nav.services: Services
- header.nav.make: What I make
- header.nav.about: About
- header.nav.contact: Contact
- header.support-link: Support
- header.lang.aria-label: Language
- header.lang.en: EN
- header.lang.fr: FR
- header.theme.label: Theme
- header.theme.option-aurora: Aurora
- header.theme.option-signal: Signal
- header.mode.to-light: Switch to light mode
- header.mode.to-dark: Switch to dark mode
- header.search.label: Search
- header.search.kbd: Ctrl K
- header.search.kbd-apple: ⌘ K (not in the mockup: shown on Apple devices)
- header.menu.aria-label: Menu

## Phone menu

- menu.aria-label: Menu
- menu.items: same strings as `header.nav.*`, then `header.support-link`

## Footer

- footer.logo.alt: DeveloPassion. Passion makes all the difference.
- footer.line: DeveloPassion is my company: AI adoption, knowledge management, and Knowii, my family of products.
- footer.newsletter.label: Get my newsletter
- footer.newsletter.placeholder: you@example.com
- footer.newsletter.button: Subscribe
- footer.newsletter.hint: More than 6,000 people read it. No spam.
- footer.newsletter.sending: Sending… (not in the mockup)
- footer.newsletter.sent: Almost done: check your inbox to confirm. (not in the mockup)
- footer.newsletter.already: You already get it. Thank you! (not in the mockup)
- footer.newsletter.invalid: Enter a valid email address. (not in the mockup)
- footer.newsletter.error: That did not work. Try again in a moment. (not in the mockup)
- footer.profiles.github.aria-label: GitHub
- footer.profiles.linkedin.aria-label: LinkedIn
- footer.profiles.youtube.aria-label: YouTube
- footer.profiles.x.aria-label: X
- footer.profiles.bluesky.aria-label: Bluesky
- footer.profiles.mastodon.aria-label: Mastodon
- footer.profiles.threads.aria-label: Threads
- footer.profiles.obsidian.aria-label: Obsidian
- footer.nav.aria-label: Footer
- footer.group-1.title: This site
- footer.group-1.work: Work with me
- footer.group-1.services: Services
- footer.group-1.make: What I make
- footer.group-1.about: About
- footer.group-1.media-kit: Media kit
- footer.group-1.contact: Contact
- footer.group-2.title: Customers
- footer.group-2.support: Support
- footer.group-2.terms: Terms
- footer.group-2.learn: Learning paths
- footer.group-2.store: Store
- footer.group-3.title: Company
- footer.group-3.legal: Legal
- footer.group-3.privacy: Privacy policy
- footer.group-3.accessibility: Accessibility
- footer.group-3.agents: For AI agents
- footer.group-4.title: Elsewhere
- footer.group-4.main-site: dsebastien.net
- footer.group-4.now: What I'm doing now
- footer.group-4.sponsors: Sponsor my open source work
- footer.bottom.company: © 2026 DeveloPassion SRL · BE 0717 561 755 · Binche, Belgium
- footer.bottom.email: sebastien@developassion.be

## Command palette

- palette.aria-label: Search
- palette.input.placeholder: Search pages, products and links
- palette.input.aria-label: Search pages, products and links
- palette.list.aria-label: Search
- palette.status.result: result (not in the mockup: one result)
- palette.status.results: results
- palette.empty: No match. Try another word. (not in the mockup)
- palette.keys.move-key: ↑↓
- palette.keys.move: to move
- palette.keys.open-key: Enter
- palette.keys.open: to open
- palette.keys.close-key: Esc
- palette.keys.close: to close
- palette.group.pages: Pages
- palette.group.work: Work with me
- palette.group.services: Services (not in the mockup: the services that are switched on)
- palette.group.make: What I make
- palette.group.profiles: Profiles (not in the mockup: the official profiles)
- palette.group.actions: Actions
- palette.pages: the strings of `header.nav.*`, then `footer.group-1.media-kit`, `header.support-link`, `footer.group-3.legal`, `footer.group-3.privacy`, `footer.group-3.accessibility`, `footer.group-2.terms`, and the name of the home page
- palette.door-1: Feature me
- palette.door-2: Sponsor me or make a deal
- palette.door-3: Partner with me
- palette.family-1: Products
- palette.family-2: Free resources
- palette.family-3: Courses
- palette.family-4: Books
- palette.family-5: Sites
- palette.family-6: Newsletter
- palette.family-7: Community
- palette.family-8: Obsidian plugins
- palette.family-9: Open source
- palette.action-write: Write to me
- palette.action-write.hint: sebastien@developassion.be
- palette.action-book: Book a call
- palette.action-book.hint: 60 minutes
- palette.action-language: Lire ce site en français
- palette.action-language.hint: FR
- palette.action-theme: Switch the theme (not in the mockup)
- palette.action-theme.hint: Aurora or Signal (not in the mockup)
- palette.action-mode: `header.mode.to-light` or `header.mode.to-dark`, the one that applies (not in the mockup)
