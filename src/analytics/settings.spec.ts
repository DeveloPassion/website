// The analytics settings from the environment of a build: none, a part, all,
// and wrong values. The hosts are examples, never the real proxy.

import { describe, expect, test } from 'bun:test'
import { analyticsOfEnvironment, analyticsTag, ANALYTICS_VARIABLES, DEFAULT_PATHS } from './settings.ts'

const FULL = {
    ANALYTICS_ORIGIN: 'https://stats.example.net',
    ANALYTICS_DOMAIN: 'example.com',
    ANALYTICS_SCRIPT_PATH: '/content/script.manual.js',
    ANALYTICS_EVENT_PATH: '/api/v1/event'
}

describe('the analytics settings', () => {
    test('the names of the variables; the origin is the one of the content security policy', () => {
        expect(ANALYTICS_VARIABLES).toEqual({
            origin: 'ANALYTICS_ORIGIN',
            domain: 'ANALYTICS_DOMAIN',
            scriptPath: 'ANALYTICS_SCRIPT_PATH',
            eventPath: 'ANALYTICS_EVENT_PATH'
        })
    })

    test('no variable: no analytics', () => {
        expect(analyticsOfEnvironment({})).toBeUndefined()
    })

    test('empty variables count as not set', () => {
        expect(analyticsOfEnvironment({ ANALYTICS_ORIGIN: '', ANALYTICS_DOMAIN: ' ', ANALYTICS_SCRIPT_PATH: '' })).toBeUndefined()
    })

    test('all variables: the addresses on the origin of the proxy', () => {
        expect(analyticsOfEnvironment(FULL)).toEqual({
            domain: 'example.com',
            script: 'https://stats.example.net/content/script.manual.js',
            event: 'https://stats.example.net/api/v1/event'
        })
    })

    test('the origin and the domain only: the paths of the guide of Plausible', () => {
        expect(analyticsOfEnvironment({ ANALYTICS_ORIGIN: 'https://stats.example.net/', ANALYTICS_DOMAIN: 'example.com' })).toEqual({
            domain: 'example.com',
            script: `https://stats.example.net${DEFAULT_PATHS.script}`,
            event: `https://stats.example.net${DEFAULT_PATHS.event}`
        })
    })

    test('a part only: the build stops and names what is missing', () => {
        expect(() => analyticsOfEnvironment({ ANALYTICS_ORIGIN: FULL.ANALYTICS_ORIGIN })).toThrow(
            'ANALYTICS_ORIGIN is set without ANALYTICS_DOMAIN'
        )
        expect(() => analyticsOfEnvironment({ ANALYTICS_DOMAIN: 'example.com' })).toThrow('ANALYTICS_DOMAIN set without ANALYTICS_ORIGIN')
        expect(() => analyticsOfEnvironment({ ANALYTICS_SCRIPT_PATH: '/js/script.manual.js' })).toThrow(
            'ANALYTICS_SCRIPT_PATH set without ANALYTICS_ORIGIN'
        )
    })

    test.each([
        ['an origin on http', { ANALYTICS_ORIGIN: 'http://stats.example.net' }, 'ANALYTICS_ORIGIN'],
        ['an origin with a path', { ANALYTICS_ORIGIN: 'https://stats.example.net/js/' }, 'ANALYTICS_ORIGIN'],
        ['a domain that is not one', { ANALYTICS_DOMAIN: 'https://example.com' }, 'ANALYTICS_DOMAIN'],
        ['the plain script', { ANALYTICS_SCRIPT_PATH: '/js/script.js' }, 'ANALYTICS_SCRIPT_PATH'],
        ['a script on another host', { ANALYTICS_SCRIPT_PATH: '//other.example/script.manual.js' }, 'ANALYTICS_SCRIPT_PATH'],
        ['a script with a query', { ANALYTICS_SCRIPT_PATH: '/js/script.manual.js?v=1' }, 'ANALYTICS_SCRIPT_PATH'],
        ['events on another host', { ANALYTICS_EVENT_PATH: 'https://other.example/api/event' }, 'ANALYTICS_EVENT_PATH']
    ])('%s: the build stops and names the variable', (_, change, name) => {
        expect(() => analyticsOfEnvironment({ ...FULL, ...change })).toThrow(name)
    })

    test('the tag: a deferred file of the proxy, with its settings in data attributes', () => {
        expect(analyticsTag(analyticsOfEnvironment(FULL)!)).toEqual({
            src: 'https://stats.example.net/content/script.manual.js',
            defer: true,
            'data-domain': 'example.com',
            'data-api': 'https://stats.example.net/api/v1/event'
        })
    })
})
