// The list of the ecosystem menu, as other sites read it (`/ecosystem.json`).
// The data is in `src/data/ecosystem.ts`; the format is described in the
// section "Ecosystem menu" of the README.

import { itemById } from '../data/catalog.ts'
import { ECOSYSTEM_HUB, ECOSYSTEM_ITEMS, ECOSYSTEM_VERSION } from '../data/ecosystem.ts'
import type { Text } from '../i18n/lang.ts'
import { SITE_ORIGIN } from '../site.ts'

export interface EcosystemSite {
    readonly id: string
    readonly name: string
    readonly url: string
    readonly line: Text
    readonly hub: boolean
}

export interface EcosystemList {
    readonly version: number
    readonly hub: string
    readonly sites: readonly EcosystemSite[]
}

/** The list of the ecosystem menu. Stops the build when an entry has no French line. */
export function ecosystemList(): EcosystemList {
    const hub = `${SITE_ORIGIN}/`
    const sites: EcosystemSite[] = [{ id: 'developassion', name: ECOSYSTEM_HUB.name, url: hub, line: ECOSYSTEM_HUB.line, hub: true }]
    for (const id of ECOSYSTEM_ITEMS) {
        const item = itemById(id)
        const fr = item.line.fr
        if (fr === undefined) {
            throw new Error(`The ecosystem menu needs a French line for the catalog item "${id}".`)
        }
        sites.push({ id, name: item.name, url: item.href, line: { en: item.line.en, fr }, hub: false })
    }
    return { version: ECOSYSTEM_VERSION, hub, sites }
}
