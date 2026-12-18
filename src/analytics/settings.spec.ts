// The analytics settings from the environment of a build: none, some, all,
// and wrong values. The hosts are examples, never the real proxy.

import { describe, expect, test } from 'bun:test'
import { analyticsOfEnvironment, analyticsOrigin, analyticsTag, ANALYTICS_VARIABLES } from './settings.ts'

const FULL = {
    SITE_ANALYTICS_DOMAIN: 'example.com',
    SITE_ANALYTICS_SCRIPT: 'https://stats.example.net/js/script.manual.js',
    SITE_ANALYTICS_EVENT: 'https://stats.example.net/api/event'
}

describe('the analytics settings', () => {
    test('the names of the variables', () => {
        expect(ANALYTICS_VARIABLES).toEqual({
            domain: 'SITE_ANALYTICS_DOMAIN',
            script: 'SITE_ANALYTICS_SCRIPT',
            event: 'SITE_ANALYTICS_EVENT'
        })
    })

    test('no variable: no analytics', () => {
        expect(analyticsOfEnvironment({})).toBeUndefined()
    })

    test('empty variables count as not set', () => {
        expect(
            analyticsOfEnvironment({ SITE_ANALYTICS_DOMAIN: '', SITE_ANALYTICS_SCRIPT: ' ', SITE_ANALYTICS_EVENT: '' })
        ).toBeUndefined()
    })

    test('all variables: the settings', () => {
        expect(analyticsOfEnvironment(FULL)).toEqual({
            domain: 'example.com',
            script: 'https://stats.example.net/js/script.manual.js',
            event: 'https://stats.example.net/api/event'
        })
    })

    test('some variables: the build stops and names the missing ones', () => {
        expect(() => analyticsOfEnvironment({ SITE_ANALYTICS_DOMAIN: 'example.com' })).toThrow(
            'set SITE_ANALYTICS_SCRIPT, SITE_ANALYTICS_EVENT, or none'
        )
        expect(() => analyticsOfEnvironment({ ...FULL, SITE_ANALYTICS_EVENT: '' })).toThrow('set SITE_ANALYTICS_EVENT,')
    })

    test.each([
        ['a domain that is not one', { SITE_ANALYTICS_DOMAIN: 'https://example.com' }, 'SITE_ANALYTICS_DOMAIN'],
        ['a script on http', { SITE_ANALYTICS_SCRIPT: 'http://stats.example.net/js/script.manual.js' }, 'SITE_ANALYTICS_SCRIPT'],
        ['the plain script', { SITE_ANALYTICS_SCRIPT: 'https://stats.example.net/js/script.js' }, 'SITE_ANALYTICS_SCRIPT'],
        ['a script with a query', { SITE_ANALYTICS_SCRIPT: 'https://stats.example.net/js/script.manual.js?v=1' }, 'SITE_ANALYTICS_SCRIPT'],
        ['a script with credentials', { SITE_ANALYTICS_SCRIPT: 'https://a:b@stats.example.net/js/script.manual.js' }, 'SITE_ANALYTICS_SCRIPT'],
        ['events on another host', { SITE_ANALYTICS_EVENT: 'https://other.example.net/api/event' }, 'SITE_ANALYTICS_EVENT'],
        ['events that are not an address', { SITE_ANALYTICS_EVENT: '/api/event' }, 'SITE_ANALYTICS_EVENT']
    ])('%s: the build stops and names the variable', (_, change, name) => {
        expect(() => analyticsOfEnvironment({ ...FULL, ...change })).toThrow(name)
    })

    test('the tag: a deferred file of the proxy, with its settings in data attributes', () => {
        const settings = analyticsOfEnvironment(FULL)!
        expect(analyticsTag(settings)).toEqual({
            src: 'https://stats.example.net/js/script.manual.js',
            defer: true,
            'data-domain': 'example.com',
            'data-api': 'https://stats.example.net/api/event'
        })
        expect(analyticsOrigin(settings)).toBe('https://stats.example.net')
    })
})
