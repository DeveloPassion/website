// The snapshot of the sources that the data files read: `snapshot.json`,
// written by `tools/sources.ts` before each build (`bun run build`). The file
// is committed: it is the last good version of the sources, so that the type
// check, the tests, the dev server and a local build with
// `SITE_SOURCES=snapshot` work with no network. The pages and the Worker
// bundle the same file, so they show the same values.
//
// A snapshot with a wrong shape does not throw here: the data check reports
// it (`sourceProblems()` of `src/data/catalog.ts`) and stops the build, and
// the tool that fetches a new snapshot can still load the data files.

import raw from './snapshot.json'
import { parseSnapshot, type Snapshot } from './parse.ts'

const EMPTY: Snapshot = { fetchedAt: '1970-01-01', store: [], plugins: [], githubPublicRepos: 0, publicNotes: 0, testimonials: [] }

function load(): { snapshot: Snapshot; problem?: string } {
    try {
        return { snapshot: parseSnapshot(raw) }
    } catch (problem) {
        return { snapshot: EMPTY, problem: problem instanceof Error ? problem.message : String(problem) }
    }
}

const loaded = load()

/** The sources as the last fetch read them. */
export const SNAPSHOT: Snapshot = loaded.snapshot

/** What is wrong with `snapshot.json`, if anything. */
export const SNAPSHOT_PROBLEM: string | undefined = loaded.problem
