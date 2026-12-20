// Mockup script: mode, theme, review options, phone menu, command palette.
// URL options for screenshots: ?mode=light|dark &design=signal &hero=statement
// &slogan=band &support=button &open=menu|palette
;(() => {
    const root = document.documentElement
    const q = new URLSearchParams(location.search)
    const pick = (key, attr, fallback) => {
        const v = q.get(key) ?? localStorage.getItem('mock-' + key) ?? fallback
        if (q.has(key)) localStorage.setItem('mock-' + key, v)
        if (v) root.setAttribute(attr, v)
        else root.removeAttribute(attr)
        return v
    }
    const system = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
    pick('mode', 'data-theme', system)
    const design = pick('design', 'data-design', '')
    if (design !== 'signal') root.removeAttribute('data-design')
    pick('hero', 'data-hero', 'portrait')
    pick('slogan', 'data-slogan', 'band')
    pick('support', 'data-support', 'link')
    if (q.has('shot')) root.setAttribute('data-shot', '')

    document.addEventListener('DOMContentLoaded', () => {
        const t = (el, name) => el.dataset[name]
        // Mode switch
        for (const b of document.querySelectorAll('[data-mode-switch]')) {
            const paint = () => {
                const dark = root.dataset.theme === 'dark'
                b.setAttribute('aria-label', dark ? t(b, 'toLight') : t(b, 'toDark'))
                b.title = b.getAttribute('aria-label')
                b.querySelector('.sun').toggleAttribute('hidden', !dark)
                b.querySelector('.moon').toggleAttribute('hidden', dark)
            }
            b.addEventListener('click', () => {
                const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
                root.dataset.theme = next
                localStorage.setItem('mock-mode', next)
                document.querySelectorAll('[data-mode-switch]').forEach((x) => x.dispatchEvent(new Event('paint')))
            })
            b.addEventListener('paint', paint)
            paint()
        }
        // Theme select
        for (const s of document.querySelectorAll('[data-design-select]')) {
            s.value = root.dataset.design === 'signal' ? 'signal' : 'aurora'
            s.addEventListener('change', () => {
                if (s.value === 'signal') root.dataset.design = 'signal'
                else root.removeAttribute('data-design')
                localStorage.setItem('mock-design', s.value === 'signal' ? 'signal' : '')
                document.querySelectorAll('[data-design-select]').forEach((x) => (x.value = s.value))
            })
        }
        // Phone menu
        const menuButton = document.querySelector('[data-menu-button]')
        const panel = document.querySelector('[data-menu-panel]')
        const setMenu = (open) => {
            panel.hidden = !open
            menuButton.setAttribute('aria-expanded', String(open))
        }
        menuButton?.addEventListener('click', () => setMenu(panel.hidden))
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && panel && !panel.hidden) {
                setMenu(false)
                menuButton.focus()
            }
        })

        // Command palette: native dialog, combobox + listbox, results are real links.
        const dialog = document.querySelector('[data-palette]')
        const input = dialog.querySelector('input')
        const list = dialog.querySelector('[role=listbox]')
        const status = dialog.querySelector('[role=status]')
        const entries = JSON.parse(document.getElementById('palette-data').textContent)
        let opener = null
        let active = 0
        const render = () => {
            const words = input.value.toLowerCase().split(/\s+/).filter(Boolean)
            const hits = entries.filter((e) => words.every((w) => (e.name + ' ' + e.group + ' ' + (e.hint ?? '')).toLowerCase().includes(w)))
            list.textContent = ''
            let group = ''
            hits.forEach((e, i) => {
                if (e.group !== group) {
                    group = e.group
                    const g = document.createElement('div')
                    g.className = 'palette-group'
                    g.setAttribute('role', 'presentation')
                    g.textContent = group
                    list.append(g)
                }
                const a = document.createElement('a')
                a.className = 'palette-item'
                a.id = 'palette-item-' + i
                a.href = e.href
                a.setAttribute('role', 'option')
                a.setAttribute('aria-selected', String(i === active))
                const name = document.createElement('span')
                name.textContent = e.name
                a.append(name)
                if (e.hint) {
                    const hint = document.createElement('small')
                    hint.textContent = e.hint
                    a.append(hint)
                }
                list.append(a)
            })
            input.setAttribute('aria-activedescendant', hits.length ? 'palette-item-' + active : '')
            status.textContent = String(hits.length) + ' ' + status.dataset.label
            list.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' })
            return hits
        }
        const open = (from) => {
            opener = from ?? document.activeElement
            setMenu(false)
            input.value = ''
            active = 0
            dialog.showModal()
            render()
        }
        dialog.addEventListener('close', () => opener?.focus?.())
        input.addEventListener('input', () => {
            active = 0
            render()
        })
        input.addEventListener('keydown', (e) => {
            const count = list.querySelectorAll('[role=option]').length
            if (e.key === 'ArrowDown') active = Math.min(active + 1, count - 1)
            else if (e.key === 'ArrowUp') active = Math.max(active - 1, 0)
            else if (e.key === 'Enter') {
                list.querySelector('[aria-selected=true]')?.click()
                return
            } else if (e.key === 'Escape' && input.value) {
                e.preventDefault()
                input.value = ''
                active = 0
            } else return
            e.preventDefault()
            render()
        })
        document.querySelectorAll('[data-palette-open]').forEach((b) => b.addEventListener('click', () => open(b)))
        document.addEventListener('keydown', (e) => {
            const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '')
            if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
                e.preventDefault()
                if (!dialog.open) open()
            }
        })
        if (q.get('open') === 'menu') setMenu(true)
        if (q.get('open') === 'palette') open()
    })
})()
