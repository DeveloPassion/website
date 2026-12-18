// French typography for a text that comes from a file (the bios and the topics
// of the media kit): a narrow no-break space (U+202F) before `; : ? !`, inside
// the French quotation marks, and between the groups of a number. The
// dictionaries and the data files hold these spaces already.

const NARROW = '\u202F'

export function frenchTypography(text: string): string {
    let result = text
        .replace(/[ \u00A0]+([;:?!»])/gu, `${NARROW}$1`)
        .replace(/«[ \u00A0]+/gu, `«${NARROW}`)
    // A number can have several groups: repeat until no plain space is left between digits.
    for (;;) {
        const next = result.replace(/(\d)[ \u00A0](\d{3})(?!\d)/gu, `$1${NARROW}$2`)
        if (next === result) {
            return result
        }
        result = next
    }
}
