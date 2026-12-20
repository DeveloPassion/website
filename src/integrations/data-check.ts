// Runs the data check (`src/data/check.ts`): a text of a data file or of the
// copy with a language missing stops the build and the start of the dev
// server. Catalog lines with no French version give one warning. In the dev
// server, the check runs again when a file of `src/data/`, `src/copy/` or
// `src/i18n/` changes: it loads the check through the dev server, so that it
// reads the changed files, logs the problems and shows them in the error
// overlay of the browser.

import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'
import { sourceProblems } from '../data/catalog.ts'
import { checkData, warningSummary, type CheckResult } from '../data/check.ts'

const WATCHED = /[\\/]src[\\/](?:data|copy|i18n)[\\/][^\\/]+\.ts$/u

function report(result: CheckResult): { warning?: string; error?: string } {
    const warning = warningSummary(result.warnings)
    const error =
        result.errors.length > 0
            ? `The data check found ${String(result.errors.length)} problems:\n${result.errors.join('\n')}`
            : undefined
    return { ...(warning === undefined ? {} : { warning }), ...(error === undefined ? {} : { error }) }
}

export function dataCheck(): AstroIntegration {
    let root: URL | undefined
    return {
        name: 'developassion:data-check',
        hooks: {
            'astro:config:setup': ({ config, logger }) => {
                root = config.root
                const { warning, error } = report(checkData())
                if (warning !== undefined) logger.warn(warning)
                // The warnings of the sources: a store item that left the feed, a plugin that the catalog does not know.
                for (const problem of sourceProblems().warnings) logger.warn(problem)
                if (error !== undefined) throw new Error(error)
            },
            'astro:server:setup': ({ server, logger }) => {
                const check = fileURLToPath(new URL('src/data/check.ts', root))
                let timer: ReturnType<typeof setTimeout> | undefined
                const rerun = (file: string): void => {
                    if (!WATCHED.test(file) || file.endsWith('.spec.ts')) return
                    clearTimeout(timer)
                    // After the dev server has seen the change, so that it loads the new files.
                    timer = setTimeout(() => {
                        void (async () => {
                            try {
                                const module = (await server.ssrLoadModule(check)) as { checkData: () => CheckResult }
                                const { warning, error } = report(module.checkData())
                                if (warning !== undefined) logger.warn(warning)
                                if (error === undefined) {
                                    logger.info('Data check: no problem')
                                    return
                                }
                                logger.error(error)
                                server.ws.send({ type: 'error', err: { message: error, stack: '' } })
                            } catch (problem) {
                                logger.error(`The data check could not run: ${String(problem)}`)
                            }
                        })()
                    }, 200)
                }
                server.watcher.on('change', rerun)
                server.watcher.on('add', rerun)
            }
        }
    }
}
