# What I make (English)

Copy for `/what-i-make/`. Source: `documentation/design/mockups/src/what-i-make.html`. The labels and the item ids are the same in `what-i-make.fr.md`.

Conventions: a line marked "(data)" comes from a data file or a source at build time; the value here is the one of the mockup. A line marked "(not in the mockup)" is a string that the build needs but the mockup does not show. `{n}` is a number and `{date}` is the date of its last check, both from data. Item names and URLs come from the catalog data and the store feed: they are not repeated here. An item id is its store id when it has one, otherwise a short id. Items on hold (the podcast, Substack, the subreddit, PKM Journal, PKM Daily, the YouTube channel, Dev Concepts) have no number and no word about rhythm.

## Page

- meta.title: What I make
- meta.description: Everything I make, on one page: products, free resources, courses, books, sites, the newsletter, the Knowii Community, Obsidian plugins and open source. (not in the mockup)

## Page head

- head.eyebrow: What I make
- head.title: Everything I make, on one page
- head.lead: Nine families. Each thing gets one line that says what it is, and a link to where it lives.

## Family navigation

- nav.aria-label: Families
- nav.family-1: Products
- nav.family-2: Free resources
- nav.family-3: Courses
- nav.family-4: Books
- nav.family-5: Sites
- nav.family-6: Newsletter
- nav.family-7: Community
- nav.family-8: Plugins
- nav.family-9: Open source
- nav.count: {n} (data: the same number as the count of each family)

## Family 1: Products

- family-1.title: Products
- family-1.count.value: 7 (data)
- family-1.count.label: products in my store
- family-1.intro: What I sell, for people who want a knowledge system that works, with AI built in. Knowii is my product family, and the Knowii Community is at its center.
- item.knowii-community: The Knowii Community, with courses and tools to master information and AI.
- item.obsidian-starter-kit: A ready-made Obsidian vault with templates, automation and an AI assistant.
- item.knowii-voice-ai: A desktop voice-to-text app. The AI runs on your own machine.
- item.knowledge-worker-kit: Everything I know about knowledge work, as a guide with a private community.
- item.ai-ghostwriter-guide: A guide to train an AI to write in your voice.
- item.it-concepts-wall: My personal IT research collection, for IT people.
- item.everything-knowledge-bundle: Most of my knowledge management products, in one bundle.
- family-1.link: Open the store

## Family 2: Free resources

- family-2.title: Free resources
- family-2.count.value: 10 (data)
- family-2.count.label: free resources
- family-2.intro: Guides, checklists and tools I give away, for anyone who starts with Obsidian, knowledge management or AI.
- item.pkm-library: Nearly 2,000 resources about personal knowledge management, in my public notes.
- item.pkm-library-vault: The same library, as a small Obsidian vault.
- item.ai-ready-starter: A setup guide and four skills, so that your AI follows the rules of your vault.
- item.beginners-guide-obsidian: A PDF guide for people who start with Obsidian.
- item.obsidian-automation-guide: A PDF guide to automate Obsidian, from templates to AI agents.
- item.obsidian-search-cheat-sheet: Which Obsidian search tool to use, in which order. The free companion of The Obsidian Search Handbook.
- item.knowledge-system-checklist: A checklist to build your own knowledge system.
- item.km-101-workshop: A recorded workshop for beginners, on YouTube.
- item.free-ai-skills: Open source skills for AI agents: Garmin, arXiv, Scholar, technical documentation and more.
- item.atelier-ia-ecole: The slides of my AI workshop for school leaders.
- item.atelier-ia-ecole.tag: In French
- family-2.link: All free resources on dsebastien.net

## Family 3: Courses

- family-3.title: Courses
- family-3.count.value: 8 (data)
- family-3.count.label: courses and workshops
- family-3.intro: Video courses and workshop recordings, for people who want to learn Obsidian, knowledge management or AI step by step.
- item.obsidian-starter-course: A video course on Obsidian and personal knowledge management, for beginners.
- item.knowledge-management-for-beginners: A video course in nine modules, from the problems to your own system.
- item.ai-master-prompt: A workshop recording: stop starting from zero each time you open ChatGPT or Claude.
- item.model-context-protocol: A workshop recording, to connect AI to your own data and tools.
- item.clarity-101: A workshop recording, to stop drifting and start designing your life.
- item.personal-organization-101: A workshop recording for beginners, to get your tasks under control.
- item.journaling-deep-dive: A workshop recording on your journal as the operating system of your life.
- item.learn-knowii: The order in which to go through what you own. For customers and members.

## Family 4: Books

- family-4.title: Books
- family-4.count.value: 4 (data)
- family-4.count.label: books published
- family-4.intro: For developers, and for people who use Obsidian.
- item.obsidian-search-handbook: How to find any note in Obsidian, when you need it. PDF and EPUB.
- item.learn-typescript: For developers who want to learn TypeScript. Published by Packt in 2019.
- item.dev-concepts: E-books on IT and software development, for junior developers.
- item.dev-concepts.volume-1: Volume 1
- item.dev-concepts.volume-2: Volume 2
- family-4.link: My books on dsebastien.net

## Family 5: Sites

- family-5.title: Sites
- family-5.count.value: 9 (data)
- family-5.count.label: sites
- family-5.intro: Where my work lives on the web. Most of it is free to read.
- item.dsebastien-net: My main site: articles, the newsletter and news.
- item.notes-site: My public notes, published from my Obsidian vault.
- item.notes-site.asof: {publicNotes} notes · {date} (data: computed at each build)
- item.concepts-site: Concepts, mental models and frameworks, one card each.
- item.concepts-site.asof: {n} concepts · {date} (data)
- item.tools-site: The tools, plugins and utilities that I built.
- item.store-site: My store. It sells and delivers all my products.
- item.obsidianstarterkit-com: The home page of the Obsidian Starter Kit.
- item.kmfb-site: The home page of the Knowledge Management for Beginners course.
- item.voice-ai-site: The home page and the documentation of Knowii Voice AI.
- item.pkm-wiki: A wiki about personal knowledge management, for people and for AI agents.

## Family 6: Newsletter

- family-6.title: Newsletter
- family-6.count.value: 2,000+ (data)
- family-6.count.label: readers by email
- family-6.count.date: · 16 Dec 2026 (data)
- family-6.intro: I write about knowledge management, knowledge work, AI and personal organization. It's free.
- item.newsletter: Read it and subscribe on my main site, or with the form at the bottom of this page.
- item.newsletter-linkedin: The same issues, for LinkedIn readers.
- item.pkm-journal: My Medium publication about personal knowledge management.
- item.substack: My newsletter, for Substack readers.
- family-6.sub.title: Audio and video
- item.podcast: My most popular articles, in audio.
- item.youtube: My videos about knowledge management and Obsidian.
- item.pkm-daily: News about personal knowledge management, on X.

## Family 7: Community

- family-7.title: Community
- family-7.count.value: 570+ (data, not confirmed yet)
- family-7.count.label: members
- family-7.count.date: · 18 Dec 2026 (data)
- family-7.intro: For knowledge workers and creators who want to learn with other people.
- item.knowii-community-space: A community of practice for knowledge work and AI. It's at the center of everything I do.
- item.subreddit: A subreddit about personal knowledge management.

## Family 8: Plugins

- family-8.title: Plugins
- family-8.count.value: 22 (data)
- family-8.count.label: on the Obsidian community site
- family-8.count.date: · 17 Dec 2026 (data)
- family-8.intro: Free and open source plugins for Obsidian users. I built more, closed source, for myself and my customers.
- item.obsidian-dataview-serializer: Writes the results of Dataview queries as Markdown.
- item.obsidian-update-time: Keeps the creation and update times of each note.
- item.obsidian-journal-base: Base views for journaling and periodic reviews.
- item.obsidian-life-tracker-base-view: Capture and visualize life data in Bases.
- item.obsidian-kanban-action-planner: Kanban boards and calendars in Bases.
- item.obsidian-graph-explorer-base-view: An interactive graph as a Bases view.
- item.obsidian-bookshelf: A bookshelf view for Bases, with real covers.
- item.obsidian-time-machine: Browse, compare and restore snapshots of a note.
- item.obsidian-hidden-folders-access: Index hidden root folders such as .claude.
- item.obsidian-expander: Replace variables across the vault.
- item.obsidian-cli-rest: Obsidian CLI commands as a local HTTP API and MCP server.
- item.obsidian-agentic-resource-discovery-server: Serves AI skills and tools to agents.
- item.obsidian-ai-editor: AI editors and panels to review and draft notes.
- item.obsidian-transcriber: Images to Markdown, with local vision models.
- item.obsidian-replicate: AI image generation through Replicate.
- item.obsidian-typefully: Social posts through Typefully.
- item.obsidian-ghost-publish: Publish notes to a Ghost blog.
- item.obsidian-book-exporter: Export books to EPUB and PDF.
- item.obsidian-remarkable-sync: Sync reMarkable notebook pages as images.
- item.obsidian-music-practice: A practice log and session plans for musicians.
- item.obsidian-note-village: A pixel-art village where your notes become villagers.
- item.obsidian-knowii-community: The Knowii Community, inside your vault.
- family-8.link: My profile on the Obsidian community site

## Family 9: Open source

- family-9.title: Open source
- family-9.count.value: 211 (data)
- family-9.count.label: public repositories on GitHub
- family-9.count.date: · 17 Dec 2026 (data)
- family-9.intro: A selection of my public projects, for developers and for people who work with AI agents.
- item.typedmark: An open specification for typed Markdown note systems.
- item.ai-wiki-template: A static-site template for cross-linked Markdown wikis.
- item.claude-code-clean-commits: A Claude Code plugin that groups changes into clean commits.
- item.claude-epic-status-line: A status line for Claude Code.
- item.ai-session-replay: An app to index and review AI coding sessions.
- item.github-radar: Keep open issues and pull requests on your radar.
- item.music-notation: Chord diagrams and tabs as SVG, from text.
- item.dsebastien-website: The source of my public notes site.
- family-9.action-sponsor: Sponsor my open source work
- family-9.link-profile: My GitHub profile
- family-9.link-repositories: All my repositories
- family-9.link-developassion: DeveloPassion on GitHub
- family-9.link-knowii-oss: knowii-oss on GitHub

## Closing call to action

- cta.text: Want to feature, sponsor or build on one of these?
- cta.action-primary: Work with me
- cta.action-secondary: Write to me

## Store items not shown as a line on this page

The store feed holds these ids too. The page does not show them as items, but the command palette, the Markdown form and `/mcp` read the catalog, so each one has a line. (not in the mockup)

- item.pkm-coaching: One hour of one-to-one coaching on your knowledge management system. (shown on the Services page)
- item.dev-concepts-volume-01: The first e-book of the series, on the mindset of software craft, for junior developers. (linked as "Volume 1" under Dev Concepts)
- item.dev-concepts-volume-02: The second e-book of the series, on what clients need, for junior developers. (linked as "Volume 2" under Dev Concepts)
- item.dev-concepts-starter-bundle: The first two Dev Concepts e-books, together.
