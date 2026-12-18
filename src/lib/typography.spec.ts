import { describe, expect, test } from 'bun:test'
import { frenchTypography as problems } from '../copy/french-typography.spec.ts'
import { frenchTypography } from './typography.ts'

describe('French typography of the media kit files', () => {
    test.each([
        'Il construit aussi des outils : plus de 20 plugins',
        'utilisé par plus de 1 000 personnes, et 2 000 000 lecteurs',
        'Les fichiers « on-dark » vont sur un fond sombre ; vraiment ? Oui !',
        `Déjà juste\u202F: rien à changer`
    ])('"%s" follows the rules once fixed', (text) => {
        expect(problems(frenchTypography(text))).toEqual([])
    })

    test('a text that follows the rules stays as it is', () => {
        const text = `Plus de 2\u202F000 personnes\u202F: «\u00A0oui\u00A0»`
        expect(frenchTypography(text)).toBe(text)
    })
})
