# Site map of developassion.be

This file specifies the pages, routes, blocks and data sources of the rebuilt company site. The design, the copy and the build follow it. It says what each text must do. It does not hold the text.

Items marked "proposal" are choices made while writing this file. They wait for review.

## 1. Purpose and visitors

The site is the place to work with Sébastien Dubois, and the source of truth about his company for AI agents. It shows the breadth and depth of his work: who he is, what he does, what he cares about, what he made, what he sells and what he gives away. It does not copy other sites. Each section says what a thing is and for whom, then links to where it lives.

The site speaks in "I". There is no "we" and no team page. DeveloPassion is the company that signs and invoices. Knowii is the product family and shows as one section of the catalog.

Visitors, in order of priority:

1. People who want to do something with me: feature me, sponsor me or make a deal, partner with me.
2. Organisations that consider one of my services.
3. People about to buy a product who check that the company is real.
4. Customers with an invoice or a support need.
5. AI agents that must answer who DeveloPassion is and what it sells. They count as much as people.

People who do not know me yet come through dsebastien.net, which points here.

Rules for all pages:

1. English is at the root with no prefix. French is under `/fr/`, with French words in the path.
2. French is a full mirror, written directly from the brief. It is not a translation.
3. No redirect on the browser language. A language switcher is the only way across.
4. No prices for services. No dates for the launch or the plans.
5. Every page has an `hreflang` pair, a canonical URL, an Open Graph image and structured data.
6. Names, links and numbers come from data files. No page repeats them by hand.
7. Private repositories are never linked.

## 2. Routes of the first release

### 2.1 Pages

| # | Page | English path | French path (proposal) |
|---|---|---|---|
| 1 | Home | `/` | `/fr/` |
| 2 | Work with me | `/work-with-me/` | `/fr/travailler-avec-moi/` |
| 3 | Media kit | `/media-kit/` | `/fr/kit-presse/` |
| 4 | Services | `/services/` | `/fr/services/` |
| 5 | About | `/about/` | `/fr/a-propos/` |
| 6 | What I make | `/what-i-make/` | `/fr/ce-que-je-cree/` |
| 6b | Testimonials | `/testimonials/` | `/fr/temoignages/` |
| 7 | Contact and booking | `/contact/` | `/fr/contact/` |
| 8 | Customer support | `/support/` | `/fr/assistance/` |
| 9 | Legal | `/legal/` | `/fr/mentions-legales/` |
| 10 | Privacy policy | `/privacy/` | `/fr/confidentialite/` |
| 11 | Accessibility statement | `/accessibility/` | `/fr/accessibilite/` |
| 12 | Terms | `/terms/` | `/fr/conditions-generales/` |
| 13 | Not found | any unknown path | any unknown path under `/fr/` |

The Work with me page has three anchors, one for each section (proposal): `#feature-me`, `#sponsor-or-deal`, `#partner` in English and `#me-inviter`, `#sponsoriser-ou-partenariat`, `#collaborer` in French. The home page doors link to them.

### 2.2 Fixed files

These files stay at their URLs. The two PDF files move byte for byte.

| URL | What it is |
|---|---|
| `/terms/` | The terms page (row 12 above). |
| `/ConditionsGeneralesDeveloPassionV2.pdf` | The current terms. |
| `/ConditionsGeneralesDeveloPassionV1.pdf` | The previous terms. |
| `/.well-known/funding-manifest-urls` | The funding manifest. Same content as today. |
| `/.well-known/security.txt` | Security contact: `security@developassion.be`. |

### 2.3 Files for agents

| URL | What it is |
|---|---|
| `/robots.txt` | Rules and Content Signals: `search=yes, ai-input=yes, ai-train=yes`. |
| `/sitemap.xml` (proposal) | Sitemap with both languages and their alternates. |
| `/llms.txt` | Index of the site for language models, both languages. |
| Markdown form of each page | One file for each page and language, made at build time. Path (proposal): the page path plus `index.md`, for example `/about/index.md` and `/fr/a-propos/index.md`. The same content is also served when a request asks for `text/markdown`. |
| `/mcp` | Read-only MCP endpoint. No sign-in, no write tool, a rate limit. |
| `/.well-known/mcp/server-card.json` (proposal) | Server card of the MCP endpoint. |
| `/.well-known/api-catalog` | API catalog (RFC 9727), listing the MCP endpoint. |

Pages also send `Link` headers that point to the Markdown form, the sitemap and the API catalog. Status codes are real: 404 for unknown paths, 301 for moved paths.

The MCP tools read the same data files as the pages: who I am, the services and their formats, the catalog, the media kit, the contact and booking links.

### 2.4 Old paths

| Old path | Behaviour |
|---|---|
| `/about/` | Kept. It is the About page. |
| `/services/` | Kept. It is the Services page. |
| `/team/` | 301 redirect to `/about/`. |
| `/elements/` | Answers 404. |

## 3. Pages

Each page has a goal, a visitor, its blocks in order, the source of each block, and one main action. All sources are data files in the repository unless said otherwise. File names are proposals. Data files keep one record for each language where a text is needed.

Data files (proposal):

| File | Holds |
|---|---|
| `profile` | Who I am: short and long bio, facts, background, role and sector. |
| `contact` | Email address, booking link, alias. |
| `legal` | Company name, legal form, registered office, company and VAT numbers. |
| `profiles` | Official profile links, with a flag for the footer and agents or catalog only. |
| `values` | The nine values of "What I care about". |
| `services` | The services, their formats and one on/off switch for each service. |
| `topics` | Topics I speak about, audiences, kinds of deal. |
| `media-kit` | Headshots, logos, bios, topics, files for download. |
| `catalog` | Families and items, with links and status. |
| `numbers` | Numbers that only I know, with the date of the last check. |
| `support` | The four entries of the support page. |

### 3.1 Home

Goal: say who I am in one sentence and send each visitor to the right place.
Visitor: all, first contact.
Main action: "Work with me".

Blocks, in this order (decided):

| # | Block | Source |
|---|---|---|
| 1 | Who I am in one sentence, with two actions: "Work with me" and "See what I make". | `profile` |
| 2 | Three doors: feature me, sponsor me or make a deal, partner with me. Each links to its section of Work with me. | `topics` |
| 3 | A strip of numbers, each with its date. | Rule for numbers (section 3.6) |
| 4 | The services: the lead service when its switch is on, then the formats. | `services` |
| 5 | What I make: one tile for each family, with its count. | `catalog` |
| 6 | A short "about" with three of the nine values. | `values`, `profile` |
| 7 | The contact block. | `contact` |

Customers get no block here. Their path is the support link in the header and the footer.

### 3.2 Work with me

Goal: let a person with a proposal see what I accept and write or book.
Visitor: hosts, journalists, event organisers, sponsors, partners.
Main action: one under each section: write to me, or book a call.

Blocks, in this order (decided):

| # | Block | Source |
|---|---|---|
| 1 | Feature me: the topics I speak about, the formats, the media kit. | `topics`, `media-kit` |
| 2 | Sponsor me or make a deal: who my audiences are, the kinds of deal I accept (for example a discount for paid Knowii members in exchange for something). No price list. | `topics`, `numbers` |
| 3 | Partner with me: the affiliate program, joint work with other creators and tool makers. Carries the affiliate disclosure. | `topics`, `catalog` |

The affiliate program is one link, to the page on dsebastien.net. Each section ends with the email address and the booking link, from `contact`.

### 3.3 Media kit

Goal: give a host or a journalist what they need without a reply from me.
Visitor: people who feature me.
Main action: download a file or write to me.

| # | Block | Source |
|---|---|---|
| 1 | Short bio and long bio. | `media-kit` |
| 2 | Headshots, with download links. | `media-kit` |
| 3 | Logos, with download links. | `media-kit` |
| 4 | Topics I speak about. | `topics` |
| 5 | Contact. | `contact` |

Downloads are tracked as events in Plausible.

### 3.4 Services

Goal: let an organisation see what I sell and in which format.
Visitor: organisations.
Main action: write to me or book a call.

| # | Block | Source |
|---|---|---|
| 1 | Lead service: AI adoption for organisations (AI governance, AI SDLC, setup of an internal AI marketplace, help with GitHub Copilot Enterprise, Claude and Claude Code). Training and workshops are its entry format. Shown only when its switch is on. | `services` |
| 2 | Proof beside the lead service: my background (architecture, security, finance sector, team lead years), my own AI work and content, the school workshop slides with no school name. | `profile`, `catalog` |
| 3 | PKM coaching. | `services` |
| 4 | Fractional CTO, as an advisory slot. | `services` |
| 5 | One line for software architecture and development on request. | `services` |
| 6 | The four fixed formats: a workshop of half a day, a training of one or three days, an advisory slot by the month with a fixed number of hours, PKM coaching by the hour. No open mission. | `services` |

A service whose switch is off shows nowhere: not on the page, not in the Markdown form, not in `llms.txt`, not through `/mcp`, not in the command palette. No prices anywhere.

### 3.5 About

Goal: show who I am as a professional, with one human paragraph.
Visitor: people who check the company and people who feature me.
Main action: write to me, or read the full story on dsebastien.net/about.

| # | Block | Source |
|---|---|---|
| 1 | Opening: I am an AI and knowledge management expert. | `profile` |
| 2 | Professional story and background. | `profile` |
| 3 | One short human paragraph. | `profile` |
| 4 | What I care about: nine values, one line each, written from my notes. | `values` |
| 5 | Facts: the company start, books, plugins, newsletter reach, with dates where a number is a hand number. | `profile`, `numbers` |
| 6 | Link to the full story on dsebastien.net/about, and to my now page. | `profile` |

Out of the page: wedding date, family details, childhood part, the end of my consulting years.

### 3.6 What I make (catalog)

Goal: show the breadth and depth of my work in one page, with a link to the place where each thing lives.
Visitor: buyers who check the company, people who feature or sponsor me.
Main action: follow the link of an item.

There is one page. There is no page for each product, site or plugin. Each family is a section with a short text on what it is and for whom, a number, and one link for each item. Sections, in this order (proposal):

| # | Family | Items | Source of items | Number |
|---|---|---|---|---|
| 1 | Products | Paid products of the store, with the Knowii membership. | Store feed `https://www.store.dsebastien.net/products-light.json` | Computed at build time: the number of entries of the feed (free ones included), not the number of items that the family lists. |
| 2 | Free resources | Guides, checklists, cheat sheet, PKM Library and its vault, free workshop, free AI skills, the school workshop slides (marked French). | `catalog` | Computed where a source exists, otherwise by rule below. |
| 3 | Courses | Obsidian Starter Course, Knowledge Management for Beginners, Knowii workshops, Knowii Learning Paths. | Store feed, `catalog` | From the feed. |
| 4 | Books | TypeScript book, two Dev Concepts volumes, The Obsidian Search Handbook. | `catalog` | Count from `catalog`. |
| 5 | Sites | Notes, concepts and tools websites, store, and the other live sites. | `catalog` | Notes and concepts counts computed from the sites when a source exists. |
| 6 | Newsletter | The newsletter and its cross-posts. | `catalog` | Hand number with date (readers on every channel: email, LinkedIn, Medium, Substack and more). |
| 7 | Community | Knowii Community, Knowii Platform when public, and the subreddit as an item on hold. | `catalog` | Hand number with date, if any. |
| 8 | Obsidian plugins | Obsidian plugins listed on the community site, with the link to my community profile. | Obsidian community plugin list | Computed at build time. |
| 9 | Open source | Selected public projects, GitHub Sponsors link, links to my GitHub profile, repositories page and the DeveloPassion and knowii-oss organisations. No generated list. | `catalog`, GitHub | Computed from GitHub. |

Rule for numbers:

1. A number that a build can compute comes from its source at build time: the store feed, the Obsidian community list, GitHub, the notes website.
2. A number that only I know sits in `numbers`, with the date of its last check. The page shows that date.
3. A number with no source and no date stays out.
4. When a source does not answer, the build fails and the last good version stays live.

Rule for items on hold: an item that is live but not maintained shows a name, one line and a link. It shows no number and no word about rhythm (no "weekly", "monthly", "regular"). The first list: the podcast, Substack, the subreddit, PKM Journal, PKM Daily, the YouTube channel, Dev Concepts.

Rule for items not live: items that are not on sale or not public are not shown. This holds until the "In the works" section exists (section 5).

Rule for French: each item has a line in English and in French. An item with no French line shows the English line, marked as English, and the build prints a warning. The school workshop slides are in French and are marked so on both language versions.

Rule for products near retirement: until decided (section 6), the list shows what the store feed holds.

### 3.7 Contact and booking

Goal: let a visitor reach me in one step.
Visitor: all.
Main action: write to me, or book a 60-minute call.

| # | Block | Source |
|---|---|---|
| 1 | What to write about, in one short list that matches the three doors and the services. | `topics`, `services` |
| 2 | The email address `sebastien@developassion.be`, as a link. | `contact` |
| 3 | The booking link. | `contact` |
| 4 | Pointer to the support page for customers. | `support` |

The email address is on every page (in the footer). `contact@developassion.be` stays an alias and is not shown. Clicks on the address and on the booking link are tracked as events in Plausible.

### 3.7b Testimonials

Goal: let a visitor see what people say about the products, in their own words.
Visitor: anyone who has not decided yet.
Main action: read, then follow the link to a product.

| # | Block | Source |
|---|---|---|
| 1 | Page head. | `testimonials` |
| 2 | A list of links to the products (no script). | testimonials feed |
| 3 | One group for each product, with its quotes, its authors and, for two of them, the link to the source. The quotes are in English on both pages (`lang="en"` on the French page). | testimonials feed, catalog |

The home page has a block of three featured quotes (short ones, at most 260 characters) between "What I make" and "About". The page holds, for each of the three slots, a group of quotes and shows the first of each with no script; a small script shows a random one of each group and a button shows other ones. The link to the page is in the footer, group "This site", and in the command palette. The feed is read at each build (`https://www.store.dsebastien.net/testimonials.json`, built from the store catalog).

### 3.8 Customer support

Goal: get a customer to their files, their start path, the community, or me.
Visitor: customers.
Main action: follow the entry that fits.

| # | Block | Source |
|---|---|---|
| 1 | Where my files are. | `support` |
| 2 | How I start: learn.knowii.net and its help page. | `support` |
| 3 | I am a Knowii member: the community. | `support` |
| 4 | I need a person: my address. | `support`, `contact` |
| 5 | The link to my.knowii.net, the customer portal, once it opens. Until then nothing: no text, no heading, no empty block. | `support` |

On the day the portal opens, set `live` of `PORTAL` (`src/data/support.ts`) to `true`: the page, its Markdown form and `/mcp` then show the link.

### 3.9 Legal

Goal: state who the company is.
Visitor: buyers who check the company, customers with an invoice.
Main action: none. Reference page.

| # | Block | Source |
|---|---|---|
| 1 | Company name (DeveloPassion), legal form (SRL), registered office, company and VAT numbers. | `legal` |
| 2 | Contact: the email address. | `contact` |
| 3 | Links to the privacy policy, the terms and the accessibility statement. | fixed |

The same data feeds the structured data of the organisation.

### 3.10 Privacy policy

Goal: say what data the site and its newsletter form collect, and why.
Visitor: all.
Main action: none.

| # | Block | Source |
|---|---|---|
| 1 | Who is responsible, and how to reach me. | `legal`, `contact` |
| 2 | Data collected: newsletter form, analytics (Plausible, first-party proxy, no cookie banner needed if none is set), server logs. | page text |
| 3 | Purposes, processors, retention, rights of the visitor. | page text |

The text needs a review of the real data flows before it is final.

### 3.11 Accessibility statement

Goal: state the target (WCAG 2.2 AA), the known gaps and how to report a problem.
Visitor: all.
Main action: write to me to report a problem.

| # | Block | Source |
|---|---|---|
| 1 | Target and scope. | page text |
| 2 | Known gaps, if any. | page text |
| 3 | How to report a problem. | `contact` |

### 3.12 Terms

Goal: keep the URLs on my invoices working.
Visitor: customers.
Main action: open the PDF.

| # | Block | Source |
|---|---|---|
| 1 | A line that says the binding text is in French, and a link to `/ConditionsGeneralesDeveloPassionV2.pdf`. | fixed |
| 2 | A link to `/ConditionsGeneralesDeveloPassionV1.pdf` as the previous version. | fixed |

The French page has the same PDF links. There is no English version and no summary in the first release. Version 2 stays the current one.

### 3.13 Not found

Goal: help a lost visitor. Status code 404.
Blocks: short message, links to Home, Work with me, What I make and Contact in the current language, and the search of the command palette.

## 4. Shared parts

### 4.1 Header

1. Site name, linking to Home in the current language.
2. Navigation (proposal): Work with me, Services, What I make, About, Contact. The media kit is reached from Work with me and the footer.
3. A support link.
4. Language switcher, theme switcher and a button that opens the command palette.

On small screens the navigation folds into one menu. All parts work with the keyboard.

### 4.2 Footer

1. Newsletter form: an email field and a button, like the form in the Ghost theme of dsebastien.net. Submits are tracked as a Plausible goal.
2. Support link.
3. Legal links: legal, privacy policy, terms, accessibility statement.
4. Email address.
5. Official profiles: GitHub, LinkedIn (personal), YouTube, X, Bluesky, Mastodon, Threads, Obsidian community profile. Source: `profiles`.
6. Link to dsebastien.net and to my now page there.

Not in the footer: the Medium company account, the old YouTube channel, Slack, the Mailchimp link, the old X and Facebook company accounts. Substack, PKM Journal, the subreddit, TikTok, Twitch and the smaller profiles appear in the catalog only.

### 4.3 Language switcher

Links to the same page in the other language. It never guesses from the browser. The choice is not stored by redirect.

### 4.4 Theme switcher

Copied from the notes website. Two themes, Aurora and Signal, each with light and dark modes. Aurora is the default, as it is. The hero of the home page, and only it, has the network of the home page of the notes website behind it: linked nodes that drift slowly, one still frame when the reader asks for less motion (decided on 2026-12-20, which replaces "no animated network background"), and a small pause button in the bottom corner of the hero that keeps the choice for the next visits (WCAG 2.2.2, decided on 2026-12-20). The theme tokens stay free of notes-website code.

### 4.5 Command palette

A small rewrite over the data files, in both languages. It opens with a keyboard shortcut and a header button. It lists pages, the sections of Work with me, the families and items of the catalog, the profiles, and the actions (write to me, book a call, switch language, switch theme). An item for a service that is switched off does not appear. It follows the outcome of the comparison of the command palettes of my sites.

### 4.6 Analytics

Plausible, through the first-party proxy, with events for clicks on the email address, the booking link, the media kit files and each link out.

## 5. Not in the first release

1. The shared ecosystem menu on all my sites.
2. The Wikidata entries.
3. The announcement of the new site.
4. The "In the works" section of the catalog, for what is not on sale yet.
5. The automatic pull of articles and news. Undecided.
6. A page for each product, site or plugin.
7. Case studies, a now page (a link to the one on dsebastien.net instead), a generated open source list, a search endpoint, the agent skills index.
8. An English version or a summary of the terms.
9. Past appearances. There is none yet, so no page and no section. A section comes with the first one.

## 6. Open points

1. Products near retirement are not decided. Until then the catalog list shows what the store feed holds.
2. French paths (proposal): all paths in the table of section 2.1 and the French anchors are my choices. Confirm or change them. Once chosen they should not change.
3. Markdown file naming (proposal): the page path plus `index.md`, and `text/markdown` negotiation.
4. Path of the server card (proposal): `/.well-known/mcp/server-card.json`. Check the current convention before the build.
5. Sitemap file name (proposal): `/sitemap.xml`, one file with both languages.
6. Home page "support link": is the header link a text link or a smaller button? To settle in the design.
7. Header navigation (proposal): five entries, without Media kit. Confirm.
8. The page "support my open source work" (GitHub Sponsors) is a section of the Open source family, plus a link in the footer (proposal), not a page of its own. Confirm.
9. Legal pages as four separate pages (proposal), not one page with sections.
10. Decided: Dev Concepts shows one time, under Books, as an item on hold, with its two volumes as links. The two volumes do not show again in the product list.
11. Decided: what is not live yet waits for the "In the works" section. The Knowii Platform is a candidate for it. Knowii AI OS stays out.
12. Decided: the themes and modes behave as on the notes website. Aurora is the default theme, and the mode follows the system setting.
13. Whether the terms of 2023 cover the four service formats. Set aside for now.
14. The hand numbers and their dates, the media kit material, the legal block and the privacy review are inputs that the build waits for.
15. Decided: one affiliate link, to the page on dsebastien.net.
