// The copy buttons of the media kit: a click copies the text of the element
// that `data-copy` names, shows the "copied" label for two seconds (both
// labels share one cell, so the button keeps its size) and tells screen
// readers through the live region that `data-status` names. The labels come
// from the markup, so this script holds no text.

const SHOWN_MS = 2000

for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-copy]')) {
    let timer: ReturnType<typeof setTimeout> | undefined
    button.addEventListener('click', () => {
        const target = document.getElementById(button.dataset['copy'] ?? '')
        const status = document.getElementById(button.dataset['status'] ?? '')
        if (target === null) {
            return
        }
        void navigator.clipboard
            .writeText(target.innerText.trim())
            .then(() => {
                button.dataset['copied'] = ''
                if (status !== null) {
                    status.textContent = button.querySelector('[data-label="copied"]')?.textContent ?? ''
                }
                clearTimeout(timer)
                timer = setTimeout(() => {
                    delete button.dataset['copied']
                    if (status !== null) {
                        status.textContent = ''
                    }
                }, SHOWN_MS)
            })
            .catch(() => {
                // No clipboard (an old browser, or no permission): the text stays on the page to select.
            })
    })
}
