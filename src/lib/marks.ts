// A text with `{name}` marks, cut into its pieces: the page puts markup (a
// link, a date) in place of each mark.

export type Piece = { readonly text: string } | { readonly mark: string }

export function pieces(text: string): Piece[] {
    return text
        .split(/(\{\w+\})/u)
        .filter((part) => part !== '')
        .map((part) => {
            const mark = /^\{(\w+)\}$/u.exec(part)?.[1]
            return mark === undefined ? { text: part } : { mark }
        })
}
