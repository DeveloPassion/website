// The sources that the build reads (section 3.6 of `documentation/site-map.md`):
// the store feed, the Obsidian community plugin list, the GitHub profile and
// the notes website. `tools/sources.ts` fetches them once before the pages
// are made and writes the snapshot that the data files read.

/** The store feed: the products, by id. The build reads `id`, `name`, `href` and `mainCategory`; never a price. */
export const STORE_FEED_URL = 'https://www.store.dsebastien.net/products-light.json'

/**
 * The hosts that a link of the store feed may point to: the store, and the
 * newsletter and notes sites where some free items live. Any other host, a
 * port, a user name or a link that is not in its plain form stops the build.
 */
export const STORE_LINK_HOSTS: readonly string[] = ['store.dsebastien.net', 'www.store.dsebastien.net', 'www.dsebastien.net', 'notes.dsebastien.net']

/** The testimonials feed of the store: every testimonial of the catalog, featured first. */
export const TESTIMONIALS_URL = 'https://www.store.dsebastien.net/testimonials.json'

/** The list of the community plugins of Obsidian. */
export const PLUGIN_LIST_URL =
    'https://raw.githubusercontent.com/obsidianmd/obsidian-releases/master/community-plugins.json'

/** The owners of my plugins in that list: the owner of the repository. The free-text `author` field never counts. */
export const PLUGIN_OWNERS: readonly string[] = ['dsebastien', 'knowii-oss']

/** The GitHub account whose public repositories the site counts. */
export const GITHUB_USER = 'dsebastien'

/** The GitHub API answer for that account (field `public_repos`). */
export const GITHUB_USER_URL = `https://api.github.com/users/${GITHUB_USER}`

/** The notes website: its `llms.txt` lists every published note type with its count of notes. */
export const NOTES_ORIGIN = 'https://notes.dsebastien.net'

export const NOTES_LLMS_URL = `${NOTES_ORIGIN}/llms.txt`

/** The heading of `llms.txt` above the indexes by note type. */
export const NOTES_INDEX_HEADING = '## Indexes by note type'

/** The User-Agent of each request: a plain name, no contact detail. */
export const USER_AGENT = 'developassion-website-build'

/** The time limit of one request, and the wait before the one retry. */
export const FETCH_TIMEOUT_MS = 20_000
export const RETRY_DELAY_MS = 3_000

/** The environment variable that makes a local build use the last snapshot: `SITE_SOURCES=snapshot`. */
export const SOURCES_VARIABLE = 'SITE_SOURCES'
