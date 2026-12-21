// The avatar of a person in a testimonial: the initials of the name and one of
// a few warm hues (`--avatar-1` to `--avatar-4` in the tokens), the same hue
// for the same name on every page.

/** How many hues the tokens give. */
export const AVATAR_HUES = 4

/** The first letter of the first and of the last word of a name, in capitals; one letter for a single word. */
export function initials(name: string): string {
    const words = name
        .trim()
        .split(/\s+/u)
        .map((word) => [...word].find((char) => /[\p{L}\p{N}]/u.test(char)) ?? '')
        .filter((letter) => letter !== '')
    if (words.length === 0) return '?'
    const first = words[0] as string
    const last = words.length > 1 ? (words[words.length - 1] as string) : ''
    return (first + last).toLocaleUpperCase('en')
}

/** A hue from 1 to `AVATAR_HUES`, the same for the same name. */
export function hueOf(name: string): number {
    let hash = 0
    for (const char of name.trim().toLocaleLowerCase('en')) {
        hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 1_000_003
    }
    return (hash % AVATAR_HUES) + 1
}
