// The manifest of the deploy job (`tools/deploy/`): Wrangler alone, at the
// exact version that the project tests with, locked.

import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8')
const manifest = (path: string): { dependencies?: Record<string, string>; devDependencies?: Record<string, string> } =>
    JSON.parse(read(path)) as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> }

describe('the deploy manifest', () => {
    const root = manifest('../package.json').devDependencies?.['wrangler']
    const deploy = manifest('./deploy/package.json')

    test('holds Wrangler alone, at the exact version of the root package.json', () => {
        expect(root).toMatch(/^\d+\.\d+\.\d+$/u)
        expect(deploy.dependencies).toEqual({ wrangler: root ?? '' })
        expect(deploy.devDependencies).toBeUndefined()
    })

    test('its lockfile locks that version', () => {
        expect(read('./deploy/bun.lock')).toContain(`"wrangler": ["wrangler@${root ?? ''}"`)
    })
})
