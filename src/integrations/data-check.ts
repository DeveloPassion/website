// Runs the data check when the dev server or the build starts: a text of a
// data file or of the copy with a language missing stops them. Catalog lines
// with no French version give one warning.

import type { AstroIntegration } from 'astro'
import { checkData, warningSummary } from '../data/check.ts'

export function dataCheck(): AstroIntegration {
    return {
        name: 'developassion:data-check',
        hooks: {
            'astro:config:setup': ({ logger }) => {
                const { errors, warnings } = checkData()
                const summary = warningSummary(warnings)
                if (summary !== undefined) {
                    logger.warn(summary)
                }
                if (errors.length > 0) {
                    throw new Error(
                        `The data check found ${String(errors.length)} problems:\n${errors.join('\n')}`
                    )
                }
            }
        }
    }
}
