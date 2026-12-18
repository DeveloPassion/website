// The merge of the catalog entries of the repository with the sources
// (section 3.6 of `documentation/site-map.md`):
// 1. A store item takes its name and its link from the store feed, by id
//    (an entry may keep its own name, where the feed has a sales title). A
//    feed id that the repository does not know is an error: a new product is
//    not launched until it is in the data of this site. A store item that
//    left the feed is dropped from the site, with a warning.
// 2. A plugin takes its name and its link from the Obsidian community list,
//    by `owner/repository`, where the owner is one of `PLUGIN_OWNERS` and the
//    repository name is the id of the catalog entry. The same key twice, or
//    the same repository name under two owners, is an error that names both
//    entries. A catalog plugin that left the list is an error. A plugin of
//    the list that the catalog does not know is a warning.
// 3. Only feed ids make store links: an entry of the repository that is in
//    the feed, or that links a product page of the store, is an error.
// This module runs in the build, the tests and the Worker: no Node module.

import type { CatalogEntry, Item } from '../data/catalog.ts'
import { PLUGIN_OWNERS } from './config.ts'
import type { CommunityPlugin, Snapshot } from './parse.ts'

export interface MergeResult {
    readonly items: readonly Item[]
    readonly errors: readonly string[]
    readonly warnings: readonly string[]
}

const CATALOG = 'src/data/catalog.ts'
const STORE_PRODUCT_PAGE = /^https:\/\/(?:www\.)?store\.dsebastien\.net\/product\//u

/** The repository name of `owner/repository`. */
const repositoryName = (repo: string): string => repo.split('/')[1] ?? repo

/** The key of a plugin: `owner/repository`, in lower case (GitHub ignores the case of both). */
const pluginKey = (repo: string): string => repo.toLowerCase()

/** A plugin of the list in an error message. */
const describePlugin = (plugin: CommunityPlugin): string => `"${plugin.id}" (${plugin.repo})`

export function mergeCatalog(entries: readonly CatalogEntry[], sources: Pick<Snapshot, 'store' | 'plugins'>): MergeResult {
    const errors: string[] = []
    const warnings: string[] = []
    const products = new Map(sources.store.map((product) => [product.id, product]))
    const plugins = new Map<string, CommunityPlugin>()
    for (const plugin of sources.plugins) {
        const key = pluginKey(plugin.repo)
        const first = plugins.get(key)
        if (first === undefined) {
            plugins.set(key, plugin)
        } else {
            errors.push(`The Obsidian community list has the repository ${key} twice: ${describePlugin(first)} and ${describePlugin(plugin)}.`)
        }
    }
    /** The plugins of the list for a catalog id: its repository name under each owner. */
    const pluginsOf = (id: string): CommunityPlugin[] =>
        PLUGIN_OWNERS.flatMap((owner) => {
            const plugin = plugins.get(pluginKey(`${owner}/${id}`))
            return plugin === undefined ? [] : [plugin]
        })
    const known = new Set<string>()

    const items: Item[] = []
    for (const entry of entries) {
        if (known.has(entry.id)) {
            errors.push(`${CATALOG} has the id "${entry.id}" twice.`)
            continue
        }
        known.add(entry.id)
        if (entry.from === 'store') {
            const { from: _from, ...rest } = entry
            const product = products.get(entry.id)
            if (product === undefined) {
                warnings.push(
                    `The store item "${entry.id}" is not in the store feed any more: the site leaves it out. Remove it from ${CATALOG}, or put it back in the store.`
                )
                continue
            }
            // The name of the feed, unless the entry keeps its own (a sales title in the feed).
            items.push({ ...rest, name: entry.name ?? product.name, href: product.href })
        } else if (entry.from === 'obsidian') {
            const { from: _from, ...rest } = entry
            const found = pluginsOf(entry.id)
            const plugin = found[0]
            if (plugin === undefined) {
                errors.push(
                    `The plugin "${entry.id}" of ${CATALOG} is not in the Obsidian community list any more: remove it from ${CATALOG}, or check its repository name.`
                )
                continue
            }
            if (found.length > 1) {
                errors.push(
                    `The plugin "${entry.id}" of ${CATALOG} matches more than one repository of the Obsidian community list: ${found.map((match) => match.repo).join(' and ')} (${found.map(describePlugin).join(' and ')}).`
                )
                continue
            }
            items.push({ ...rest, name: plugin.name, href: `https://github.com/${plugin.repo}` })
        } else {
            const { from: _from, ...item } = entry
            if (products.has(entry.id)) {
                errors.push(
                    `The entry "${entry.id}" of ${CATALOG} is in the store feed: mark it from: 'store' and remove its name and link, so that they come from the feed.`
                )
                continue
            }
            if (STORE_PRODUCT_PAGE.test(entry.href)) {
                errors.push(
                    `The entry "${entry.id}" of ${CATALOG} links a product page of the store (${entry.href}): only the ids of the store feed make store links.`
                )
                continue
            }
            items.push(item)
        }
    }

    for (const product of sources.store) {
        if (!known.has(product.id)) {
            errors.push(
                `The store feed has the product "${product.id}" ("${product.name}", store category ${product.category}) that ${CATALOG} does not know. Add an entry { id: '${product.id}', from: 'store', family, line: { en, fr }, status } before the product is launched.`
            )
        }
    }
    // In lower case, as the lookup of the plugins.
    const knownLower = new Set([...known].map((id) => id.toLowerCase()))
    for (const plugin of plugins.values()) {
        if (!knownLower.has(repositoryName(plugin.repo).toLowerCase())) {
            warnings.push(
                `The Obsidian community list has the plugin "${plugin.name}" (${plugin.repo}) that ${CATALOG} does not know: add it with from: 'obsidian' and its line.`
            )
        }
    }

    // A link to a part that the site leaves out goes with it.
    const kept = new Set(items.map((item) => item.id))
    const linked = items.map((item) =>
        item.parts === undefined || item.parts.every((part) => kept.has(part.item))
            ? item
            : { ...item, parts: item.parts.filter((part) => kept.has(part.item)) }
    )
    return { items: linked, errors, warnings }
}
