// The ecosystem menu: the list of the sites of Sébastien Dubois that every one
// of them shows in a shared menu, with developassion.be as the hub (decision of
// 2026-12-17). This site serves the list at `ECOSYSTEM_PATH`; each other site
// takes a copy of it at its build and draws the menu with its own code. No
// script loads across sites.
//
// The hub is the only entry with its own text here. The other entries are items
// of the catalog (`src/data/catalog.ts`): their name, link and line come from
// there, so a change of a site is one change.

import type { Text } from '../i18n/lang.ts'

/** The address of the list on this site. Other sites read it: it must not move. */
export const ECOSYSTEM_PATH = '/ecosystem.json'

/** The version of the format of the list. A change that breaks a reader raises it. */
export const ECOSYSTEM_VERSION = 1

/** The first entry of the menu: this site. */
export const ECOSYSTEM_HUB: { readonly name: string; readonly line: Text } = {
    name: 'DeveloPassion',
    line: {
        en: 'My company site: services and everything I make.',
        fr: 'Le site de mon entreprise\u202F: services et tout ce que je crée.'
    }
}

/** The other entries, in the order of the menu: ids of catalog items. */
export const ECOSYSTEM_ITEMS: readonly string[] = [
    'dsebastien-net',
    'notes-site',
    'concepts-site',
    'tools-site',
    'store-site',
    'knowii-community'
]
