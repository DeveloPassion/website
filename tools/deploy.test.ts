// The manifest of the deploy job (`tools/deploy/`): Wrangler alone, at the
// exact version that the project tests with, locked. And the `overrides` of
// both manifests: the same in both, exact, and never below what a parent asks.

import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

type Versions = Record<string, string>
type Manifest = { dependencies?: Versions; devDependencies?: Versions; overrides?: Versions }
type Declares = { dependencies?: Versions; devDependencies?: Versions; optionalDependencies?: Versions; peerDependencies?: Versions }
type Lock = { workspaces?: Record<string, Declares>; packages?: Record<string, unknown[]> }

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8')
const manifest = (path: string): Manifest => JSON.parse(read(path)) as Manifest
// bun.lock is JSON with trailing commas: Bun reads it as JSONC.
const lockfile = (path: string): Lock => Bun.JSONC.parse(read(path)) as Lock

const EXACT = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u

/** The deploy overrides that differ from the root override of the same package. */
const overrideMismatches = (root: Versions, deploy: Versions): string[] =>
    Object.entries(deploy)
        .filter(([name, version]) => root[name] !== version)
        .map(
            ([name, version]) =>
                `tools/deploy/package.json overrides ${name} with ${version}, package.json with ${root[name] ?? 'nothing'}: make them equal, then run bun install in both folders.`,
        )

/** The overrides that are not an exact version. */
const nonExactOverrides = (overrides: Versions, where: string): string[] =>
    Object.entries(overrides)
        .filter(([, version]) => !EXACT.test(version))
        .map(([name, version]) => `${where} overrides ${name} with "${version}": write an exact version, with no ^, ~, range or tag.`)

/** -1, 0 or 1. Versions are `major.minor.patch` with an optional prerelease. */
const compareVersions = (a: string, b: string): number => {
    const [aMain = '', aPre] = a.split(/-(.*)/su)
    const [bMain = '', bPre] = b.split(/-(.*)/su)
    const aParts = aMain.split('.').map(Number)
    const bParts = bMain.split('.').map(Number)
    for (let i = 0; i < 3; i++) {
        const diff = (aParts[i] ?? 0) - (bParts[i] ?? 0)
        if (diff !== 0) return Math.sign(diff)
    }
    if (aPre === bPre) return 0
    if (aPre === undefined) return 1
    if (bPre === undefined) return -1
    return Math.sign(aPre.localeCompare(bPre, 'en', { numeric: true }))
}

const COMPARATOR = /^(>=|<=|>|<|=|\^|~)?v?(\d+|[xX*])(?:\.(\d+|[xX*]))?(?:\.(\d+|[xX*]))?(-[0-9A-Za-z.-]+)?$/u

/**
 * The lowest version that a range accepts, or null when the range has a form
 * that this function does not read (a tag, an alias, a URL). A `>` bound
 * counts as its own version: close enough to catch a downgrade.
 */
const lowerBound = (range: string): string | null => {
    const bounds: string[] = []
    for (const alternative of range.split('||')) {
        let tokens = alternative.replace(/(>=|<=|>|<|=|\^|~)\s+/gu, '$1').trim().split(/\s+/u).filter(Boolean)
        if (tokens[1] === '-') tokens = tokens.slice(0, 1)
        let bound = '0.0.0'
        for (const token of tokens) {
            const match = COMPARATOR.exec(token)
            if (match === null) return null
            const [, operator = '', major = '0', minor = '0', patch = '0', pre = ''] = match
            if (operator === '<' || operator === '<=') continue
            const number = (part: string): string => (/^\d+$/u.test(part) ? part : '0')
            const version = `${number(major)}.${number(minor)}.${number(patch)}${pre}`
            if (compareVersions(version, bound) > 0) bound = version
        }
        bounds.push(bound)
    }
    return bounds.reduce((lowest, bound) => (compareVersions(bound, lowest) < 0 ? bound : lowest))
}

const declared = (declares: Declares, name: string): string | undefined =>
    declares.dependencies?.[name] ?? declares.devDependencies?.[name] ?? declares.optionalDependencies?.[name] ?? declares.peerDependencies?.[name]

/** Each package (and workspace) of a lockfile that declares `name`, with the range it declares. */
const parentsOf = (lock: Lock, name: string): { parent: string; range: string }[] => {
    const parents: { parent: string; range: string }[] = []
    for (const [path, declares] of Object.entries(lock.workspaces ?? {})) {
        const range = declared(declares, name)
        if (range !== undefined) parents.push({ parent: path === '' ? 'the root workspace' : `the workspace ${path}`, range })
    }
    for (const entry of Object.values(lock.packages ?? {})) {
        const [ident, , meta] = entry
        if (typeof ident !== 'string' || typeof meta !== 'object' || meta === null) continue
        const range = declared(meta as Declares, name)
        if (range !== undefined) parents.push({ parent: ident, range })
    }
    return parents
}

/** The overrides that force a package below the version that one of its parents declares. */
const downgrades = (overrides: Versions, lock: Lock, where: string): string[] =>
    Object.entries(overrides).flatMap(([name, version]) =>
        // A version that is not exact is the job of nonExactOverrides.
        (EXACT.test(version) ? parentsOf(lock, name) : []).flatMap(({ parent, range }) => {
            const bound = lowerBound(range)
            if (bound === null) {
                return [`${parent} asks for ${name} "${range}" in ${where}, a form that this test does not read: check by hand that the override ${version} is not lower, then teach lowerBound this form.`]
            }
            if (compareVersions(version, bound) >= 0) return []
            return [
                `The override of ${name} (${version}) is below ${bound}, which ${parent} asks for ("${range}") in ${where}: remove the override of ${name}, or raise it to ${bound} or later, in each manifest that holds it, then run bun install.`,
            ]
        }),
    )

const lockWith = (packages: Record<string, unknown[]>): Lock => ({ workspaces: { '': { dependencies: { app: '1.0.0' } } }, packages })
const parent = (ident: string, dependencies: Versions): unknown[] => [ident, '', { dependencies }, 'sha512-x']

describe('the override rules, on fixtures', () => {
    test('a deploy override must equal the root override', () => {
        expect(overrideMismatches({ ws: '8.23.4', 'css-what': '8.1.0' }, { ws: '8.23.4' })).toEqual([])
        expect(overrideMismatches({ ws: '8.23.4' }, { ws: '8.23.3' })).toHaveLength(1)
        expect(overrideMismatches({ ws: '8.23.4' }, { ws: '8.23.3' })[0]).toContain('make them equal')
        expect(overrideMismatches({}, { ws: '8.23.4' })).toHaveLength(1)
    })

    test('an override must be an exact version', () => {
        expect(nonExactOverrides({ ws: '8.23.4', x: '1.0.0-beta.1' }, 'package.json')).toEqual([])
        for (const bad of ['^8.23.4', '~8.23.4', '>=8.23.4', '8.x', '8', 'latest', '8.23.4 || 9.0.0', '']) {
            expect(nonExactOverrides({ ws: bad }, 'package.json')).toHaveLength(1)
        }
    })

    test('versions compare by number, and a prerelease is below its release', () => {
        expect(compareVersions('8.23.4', '8.21.0')).toBe(1)
        expect(compareVersions('8.21.0', '8.23.4')).toBe(-1)
        expect(compareVersions('8.23.4', '8.23.4')).toBe(0)
        expect(compareVersions('8.10.0', '8.9.0')).toBe(1)
        expect(compareVersions('9.0.0-beta', '9.0.0')).toBe(-1)
        expect(compareVersions('9.0.0-beta.2', '9.0.0-beta.10')).toBe(-1)
    })

    test('the lower bound of a range', () => {
        expect(lowerBound('8.21.0')).toBe('8.21.0')
        expect(lowerBound('=8.21.0')).toBe('8.21.0')
        expect(lowerBound('^7.0.0')).toBe('7.0.0')
        expect(lowerBound('~7.1.2')).toBe('7.1.2')
        expect(lowerBound('>=5.0.2')).toBe('5.0.2')
        expect(lowerBound('>= 5.0.2 <6')).toBe('5.0.2')
        expect(lowerBound('^4.1.0 || ^5.0.0')).toBe('4.1.0')
        expect(lowerBound('>1.20260305.0 <2.0.0-0')).toBe('1.20260305.0')
        expect(lowerBound('1.2.3 - 2.0.0')).toBe('1.2.3')
        expect(lowerBound('8.x')).toBe('8.0.0')
        expect(lowerBound('<2.0.0')).toBe('0.0.0')
        expect(lowerBound('*')).toBe('0.0.0')
        expect(lowerBound('latest')).toBeNull()
        expect(lowerBound('npm:ws@8.0.0')).toBeNull()
    })

    test('the parents of a package, in the packages and in the workspaces', () => {
        const lock: Lock = {
            workspaces: { '': { devDependencies: { ws: '8.0.0' } } },
            packages: {
                miniflare: parent('miniflare@5.0.0', { ws: '8.21.0' }),
                'happy-dom': ['happy-dom@21.0.4', '', { peerDependencies: { ws: '^8.18.0' } }, 'sha512-x'],
                ws: ['ws@8.23.4', '', {}, 'sha512-x'],
            },
        }
        expect(parentsOf(lock, 'ws')).toEqual([
            { parent: 'the root workspace', range: '8.0.0' },
            { parent: 'miniflare@5.0.0', range: '8.21.0' },
            { parent: 'happy-dom@21.0.4', range: '^8.18.0' },
        ])
        expect(parentsOf(lock, 'css-what')).toEqual([])
    })

    test('an override may not force a package below what a parent pins', () => {
        const pins = (ws: string): Lock => lockWith({ miniflare: parent('miniflare@5.0.0', { ws }) })
        expect(downgrades({ ws: '8.23.4' }, pins('8.21.0'), 'bun.lock')).toEqual([])
        expect(downgrades({ ws: '8.23.4' }, pins('8.23.4'), 'bun.lock')).toEqual([])
        const lower = downgrades({ ws: '8.23.4' }, pins('8.24.0'), 'bun.lock')
        expect(lower).toHaveLength(1)
        expect(lower[0]).toContain('miniflare@5.0.0')
        expect(lower[0]).toContain('remove the override of ws, or raise it to 8.24.0 or later')
    })

    test('an override may not force a package below the lower bound of a parent range', () => {
        const asks = (range: string): Lock => lockWith({ svgo: parent('svgo@4.1.0', { 'css-what': range }) })
        expect(downgrades({ 'css-what': '8.1.0' }, asks('^7.0.0'), 'bun.lock')).toEqual([])
        expect(downgrades({ 'css-what': '8.1.0' }, asks('^8.1.0'), 'bun.lock')).toEqual([])
        expect(downgrades({ 'css-what': '8.1.0' }, asks('^8.2.0'), 'bun.lock')).toHaveLength(1)
        expect(downgrades({ 'css-what': '8.1.0' }, asks('latest'), 'bun.lock')).toHaveLength(1)
    })
})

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

describe('the overrides of both manifests', () => {
    const rootOverrides = manifest('../package.json').overrides ?? {}
    const deployOverrides = manifest('./deploy/package.json').overrides ?? {}

    test('each deploy override equals the root override of the same package', () => {
        expect(overrideMismatches(rootOverrides, deployOverrides)).toEqual([])
    })

    test('each override is an exact version', () => {
        expect([...nonExactOverrides(rootOverrides, 'package.json'), ...nonExactOverrides(deployOverrides, 'tools/deploy/package.json')]).toEqual([])
    })

    test('no override forces a package below the version that a parent declares in the lockfile', () => {
        expect([
            ...downgrades(rootOverrides, lockfile('../bun.lock'), 'bun.lock'),
            ...downgrades(deployOverrides, lockfile('./deploy/bun.lock'), 'tools/deploy/bun.lock'),
        ]).toEqual([])
    })
})
