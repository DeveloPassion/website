#!/usr/bin/env bun
/**
 * Fetches the sources of the site once, before the pages are made, and writes
 * the snapshot that the data files read (`src/sources/snapshot.json`).
 * `bun run build` runs it first.
 *
 * 1. Live (the default): fetches the store feed, the testimonials feed of
 *    the store, the Obsidian community plugin list, the GitHub profile and the `llms.txt` of the notes website,
 *    with a time limit and one retry each, and merges them with the catalog.
 *    When a source does not answer, its shape is wrong or the merge finds an
 *    error, it exits 1 and keeps the snapshot as it is: the build stops, and
 *    the last good version of the site stays live.
 * 2. Snapshot (`--snapshot`, or `SITE_SOURCES=snapshot`): for local work with
 *    no network. Checks the snapshot of the repository and keeps it, with a
 *    warning: the numbers keep the date of that snapshot. Never deploy such a
 *    build.
 *
 * Usage: bun tools/sources.ts [--snapshot]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { catalogEntries } from '../src/data/catalog.ts'
import { SOURCES_VARIABLE } from '../src/sources/config.ts'
import { fetchSources, type Fetch } from '../src/sources/fetch.ts'
import { mergeCatalog } from '../src/sources/merge.ts'
import { parseSnapshot, type Snapshot } from '../src/sources/parse.ts'

export const SNAPSHOT_FILE = fileURLToPath(new URL('../src/sources/snapshot.json', import.meta.url))

/** The snapshot as JSON, one product or plugin per line, so that a change shows as a small diff. */
export function snapshotJson(snapshot: Snapshot): string {
    const list = (values: readonly unknown[]): string =>
        values.length === 0 ? '[]' : `[\n${values.map((value) => `        ${JSON.stringify(value)}`).join(',\n')}\n    ]`
    return [
        '{',
        `    "fetchedAt": ${JSON.stringify(snapshot.fetchedAt)},`,
        `    "store": ${list(snapshot.store)},`,
        `    "plugins": ${list(snapshot.plugins)},`,
        `    "githubPublicRepos": ${String(snapshot.githubPublicRepos)},`,
        `    "publicNotes": ${String(snapshot.publicNotes)},`,
        `    "testimonials": ${list(snapshot.testimonials)}`,
        '}',
        ''
    ].join('\n')
}

/** What changed between two snapshots, one line each: the numbers, the products and the plugins. */
export function snapshotChanges(before: Snapshot | undefined, after: Snapshot): string[] {
    if (before === undefined) return ['no snapshot before']
    const changes: string[] = []
    const number = (label: string, a: number, b: number): void => {
        if (a !== b) changes.push(`${label}: ${String(a)} -> ${String(b)}`)
    }
    number('public repositories on GitHub', before.githubPublicRepos, after.githubPublicRepos)
    number('public notes', before.publicNotes, after.publicNotes)
    number('my plugins in the community list', before.plugins.length, after.plugins.length)
    number('products in the store feed', before.store.length, after.store.length)
    const keyed = <T extends { id: string }>(label: string, a: readonly T[], b: readonly T[], show: (value: T) => string): void => {
        const old = new Map(a.map((value) => [value.id, value]))
        const now = new Map(b.map((value) => [value.id, value]))
        for (const [id, value] of now) {
            const was = old.get(id)
            if (was === undefined) changes.push(`${label} added: ${id}`)
            else if (show(was) !== show(value)) changes.push(`${label} changed: ${id} (${show(was)} -> ${show(value)})`)
        }
        for (const id of old.keys()) if (!now.has(id)) changes.push(`${label} removed: ${id}`)
    }
    number('testimonials', before.testimonials.length, after.testimonials.length)
    keyed('store product', before.store, after.store, (product) => `${product.name} | ${product.href}`)
    keyed('plugin', before.plugins, after.plugins, (plugin) => `${plugin.name} | ${plugin.repo}`)
    return changes
}

/** The outputs of a run: the console, or a list in the tests. */
export interface Output {
    readonly log: (line: string) => void
    readonly warn: (line: string) => void
    readonly error: (line: string) => void
}

export interface RunOptions {
    readonly args: readonly string[]
    readonly env: Readonly<Record<string, string | undefined>>
    /** The snapshot file. Default: `src/sources/snapshot.json`. */
    readonly file?: string
    /** The network and the day, for the tests. */
    readonly fetch?: Fetch
    readonly now?: Date
    readonly timeoutMs?: number
    readonly retryDelayMs?: number
    readonly output?: Output
}

function readSnapshot(file: string): Snapshot | undefined {
    try {
        return parseSnapshot(JSON.parse(readFileSync(file, 'utf8')) as unknown)
    } catch {
        return undefined
    }
}

/** Runs the step and returns its exit code: 0 when the snapshot is usable, 1 when the build must stop. */
export async function runSources(options: RunOptions): Promise<number> {
    const file = options.file ?? SNAPSHOT_FILE
    const out = options.output ?? { log: console.log, warn: console.warn, error: console.error }
    const stop = (lines: readonly string[]): number => {
        out.error(
            [
                'The sources of the site are not usable, so the build stops (the last good version of the site stays live):',
                ...lines.map((line) => `  - ${line}`),
                `For local work with no network: ${SOURCES_VARIABLE}=snapshot bun run build (never deploy that build).`
            ].join('\n')
        )
        return 1
    }
    /** Checks a snapshot against the catalog: the errors stop the build. */
    const merge = (snapshot: Snapshot): readonly string[] => {
        const { errors, warnings } = mergeCatalog(catalogEntries(), snapshot)
        for (const warning of warnings) out.warn(`Warning: ${warning}`)
        return errors
    }

    const previous = readSnapshot(file)
    if (options.args.includes('--snapshot') || options.env[SOURCES_VARIABLE] === 'snapshot') {
        if (previous === undefined) return stop([`${file} is missing or has a wrong shape.`])
        const errors = merge(previous)
        if (errors.length > 0) return stop(errors)
        out.warn(
            `Warning: the build uses the snapshot of the sources of ${previous.fetchedAt}, not the live sources. Its numbers keep that date. Do not deploy this build.`
        )
        return 0
    }
    let snapshot: Snapshot
    try {
        const token = options.env['GITHUB_TOKEN']
        snapshot = await fetchSources({
            ...(options.fetch === undefined ? {} : { fetch: options.fetch }),
            ...(options.now === undefined ? {} : { now: options.now }),
            ...(options.timeoutMs === undefined ? {} : { timeoutMs: options.timeoutMs }),
            ...(options.retryDelayMs === undefined ? {} : { retryDelayMs: options.retryDelayMs }),
            ...(token === undefined ? {} : { githubToken: token })
        })
    } catch (problem) {
        return stop((problem instanceof Error ? problem.message : String(problem)).split('\n'))
    }
    const errors = merge(snapshot)
    if (errors.length > 0) return stop(errors)
    writeFileSync(file, snapshotJson(snapshot))
    out.log(
        `Sources of ${snapshot.fetchedAt}: ${String(snapshot.store.length)} store products, ${String(snapshot.plugins.length)} plugins, ${String(snapshot.githubPublicRepos)} public repositories, ${String(snapshot.publicNotes)} public notes, ${String(snapshot.testimonials.length)} testimonials.`
    )
    for (const change of snapshotChanges(previous, snapshot)) out.log(`  changed: ${change}`)
    return 0
}

if (import.meta.main) {
    process.exit(await runSources({ args: process.argv.slice(2), env: process.env }))
}
