// Type popover for `.api-ref` elements (inline code, code blocks, API tables).
// The index is fetched once, on the first hover or focus.

interface Member {
  name: string
  type: string
  optional: boolean
  doc: string
  default?: string
  members?: Member[]
}

interface Entry {
  name: string
  pkg: string
  kind: string
  doc: string
  signature: string
  membersLabel?: string
  members?: Member[]
  href: string
  hrefLabel: string
}

const base = document.body.dataset.base ?? '/'
let index: Promise<Map<string, Entry>> | undefined

function load(): Promise<Map<string, Entry>> {
  index ??= fetch(`${base}api.json`)
    .then((r) => (r.ok ? (r.json() as Promise<Entry[]>) : Promise.reject(new Error(String(r.status)))))
    .then((list) => new Map(list.map((e) => [e.name, e])))
    .catch(() => new Map())
  return index
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${String(c.charCodeAt(0))};`)
const prose = (s: string) => esc(s).replace(/`([^`]+)`/g, (_, code: string) => `<code>${code}</code>`)

const KEYWORDS = new Set(['function', 'interface', 'type', 'const', 'class', 'extends', 'readonly', 'keyof', 'typeof'])
const PRIMITIVES = new Set(['string', 'number', 'boolean', 'void', 'undefined', 'null', 'unknown', 'any', 'never', 'true', 'false'])

/** Tiny type highlighter; known API names become links. */
function typeHtml(source: string, names: Map<string, Entry>, self?: string): string {
  return source.replace(/('[^']*'|"[^"]*")|([A-Za-z_$][\w$]*)|([^\w$'"]+)/g, (_, str: string, word: string, other: string) => {
    if (str) return `<span class="t-str">${esc(str)}</span>`
    if (other) return `<span class="t-punct">${esc(other)}</span>`
    if (KEYWORDS.has(word)) return `<span class="t-kw">${word}</span>`
    if (PRIMITIVES.has(word)) return `<span class="t-prim">${word}</span>`
    const target = names.get(word)
    if (target && word !== self) return `<a class="t-ref" href="${esc(target.href)}">${word}</a>`
    return `<span class="${/^[A-Z]/.test(word) ? 't-type' : 't-id'}">${word}</span>`
  })
}

function memberHtml(m: Member, names: Map<string, Entry>): string {
  const head = `<code class="m-name">${esc(m.name)}${m.optional ? '<span class="m-opt">?</span>' : ''}</code><code class="m-type">${typeHtml(m.type, names)}</code>`
  const meta = [m.doc && `<p class="m-doc">${prose(m.doc)}</p>`, m.default && `<p class="m-default">Default <code>${esc(m.default)}</code></p>`]
    .filter(Boolean)
    .join('')
  if (m.members?.length) {
    return `<li><details><summary>${head}</summary>${meta}<ul class="m-list">${m.members.map((c) => memberHtml(c, names)).join('')}</ul></details></li>`
  }
  return `<li><div class="m-row">${head}</div>${meta}</li>`
}

function render(entry: Entry, names: Map<string, Entry>): string {
  const members = entry.members?.length
    ? `<details class="pop-members" ${entry.members.length <= 6 ? 'open' : ''}><summary>${esc(entry.membersLabel ?? 'Members')} <span>${String(entry.members.length)}</span></summary><ul class="m-list">${entry.members.map((m) => memberHtml(m, names)).join('')}</ul></details>`
    : ''
  return `<div class="pop-head"><span class="pop-kind" data-kind="${esc(entry.kind)}">${esc(entry.kind)}</span><span class="pop-pkg">${esc(entry.pkg)}</span></div>
<pre class="pop-sig"><code>${typeHtml(entry.signature, names, entry.name)}</code></pre>
${entry.doc ? `<p class="pop-doc">${prose(entry.doc)}</p>` : ''}
${members}
<a class="pop-link" href="${esc(entry.href)}">${esc(entry.hrefLabel)} <span aria-hidden="true">→</span></a>`
}

// ---------- Popover element ----------

const pop = document.createElement('div')
pop.className = 'api-pop'
pop.id = 'api-pop'
pop.setAttribute('role', 'dialog')
pop.setAttribute('aria-label', 'API details')
pop.hidden = true
document.body.append(pop)

let current: HTMLElement | null = null
let showTimer = 0
let hideTimer = 0

function place(target: HTMLElement) {
  const r = target.getBoundingClientRect()
  const margin = 8
  const width = Math.min(pop.offsetWidth, window.innerWidth - margin * 2)
  const left = Math.min(Math.max(margin, r.left), window.innerWidth - width - margin)
  const below = window.innerHeight - r.bottom
  const above = r.top
  pop.style.left = `${String(left)}px`
  if (below >= Math.min(pop.offsetHeight, 320) + margin || below >= above) {
    pop.style.top = `${String(r.bottom + 6)}px`
    pop.style.bottom = ''
    pop.style.maxHeight = `${String(below - margin - 6)}px`
  } else {
    pop.style.top = ''
    pop.style.bottom = `${String(window.innerHeight - r.top + 6)}px`
    pop.style.maxHeight = `${String(above - margin - 6)}px`
  }
}

async function show(target: HTMLElement) {
  const name = target.dataset.api
  if (!name) return
  const names = await load()
  const entry = names.get(name)
  if (!entry) return
  current?.removeAttribute('aria-expanded')
  current = target
  target.setAttribute('aria-expanded', 'true')
  target.setAttribute('aria-controls', pop.id)
  pop.innerHTML = render(entry, names)
  pop.hidden = false
  pop.scrollTop = 0
  place(target)
}

function hide() {
  window.clearTimeout(showTimer)
  pop.hidden = true
  current?.removeAttribute('aria-expanded')
  current = null
}

const refOf = (el: EventTarget | null) => (el instanceof Element ? el.closest<HTMLElement>('.api-ref') : null)

document.addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch') return
  const ref = refOf(e.target)
  if (ref) {
    window.clearTimeout(hideTimer)
    if (ref !== current) {
      window.clearTimeout(showTimer)
      showTimer = window.setTimeout(() => void show(ref), 160)
    }
  } else if (pop.contains(e.target as Node)) {
    window.clearTimeout(hideTimer)
  }
})

document.addEventListener('pointerout', (e) => {
  if (e.pointerType === 'touch') return
  const leaving = refOf(e.target) ?? (pop.contains(e.target as Node) ? pop : null)
  if (!leaving) return
  const to = e.relatedTarget as Node | null
  if (to && (pop.contains(to) || refOf(to) === current)) return
  window.clearTimeout(showTimer)
  hideTimer = window.setTimeout(hide, 220)
})

document.addEventListener('focusin', (e) => {
  const ref = refOf(e.target)
  if (ref) void show(ref)
  else if (!pop.contains(e.target as Node)) hide()
})

// Taps toggle a reference; mouse clicks only open (focus may already have).
let lastPointer = 'mouse'
document.addEventListener('pointerdown', (e) => {
  lastPointer = e.pointerType
})

document.addEventListener('click', (e) => {
  const ref = refOf(e.target)
  if (ref && !ref.closest('a')) {
    if (lastPointer === 'touch' && ref === current && !pop.hidden) hide()
    else if (ref !== current || pop.hidden) void show(ref)
  } else if (!pop.contains(e.target as Node)) {
    hide()
  }
})

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !pop.hidden) {
    const back = current
    hide()
    back?.focus()
  }
})

window.addEventListener('resize', hide)
window.addEventListener('scroll', () => !pop.hidden && current && place(current), { passive: true })

// API tables carry plain type text; mark the names that exist once the index is loaded.
const maybes = document.querySelectorAll<HTMLElement>('[data-api-maybe]')
if (maybes.length) {
  const mark = () =>
    void load().then((names) =>
      maybes.forEach((el) => {
        const name = el.dataset.apiMaybe!
        if (!names.has(name)) return
        el.classList.add('api-ref')
        el.dataset.api = name
        el.tabIndex = 0
      }),
    )
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(mark)
  else setTimeout(mark, 300)
}
