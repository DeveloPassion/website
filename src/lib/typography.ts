// French typography for a text that comes from a file (the bios and the topics
// of the media kit): a narrow no-break space (U+202F) before `; : ?` and `!`
// and between the groups of a number, a no-break space (U+00A0) inside « ».
// The dictionaries and the data files hold these spaces already
// (`src/copy/french-typography.spec.ts`).

const NARROW = '\u202F'
const NO_BREAK = '\u00A0'

export function frenchTypography(text: string): string {
    let result = text
        .replace(/[ \u00A0\u202F]*([;:?!])/gu, `${NARROW}$1`)
        .replace(/«[ \u00A0\u202F]*/gu, `«${NO_BREAK}`)
        .replace(/[ \u00A0\u202F]*»/gu, `${NO_BREAK}»`)
    // A number can have several groups: repeat until no plain space is left between digits.
    for (;;) {
        const next = result.replace(/(\d)[ \u00A0](\d{3})(?!\d)/gu, `$1${NARROW}$2`)
        if (next === result) {
            return result
        }
        result = next
    }
}
