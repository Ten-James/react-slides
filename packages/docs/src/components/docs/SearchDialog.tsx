import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { ArrowElbowDownLeftIcon, HashIcon, MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'

interface IndexEntry {
  href: string
  title: string
  section: string
  description: string
  headings: { text: string; slug: string }[]
  text: string
}

interface Result {
  key: string
  href: string
  title: string
  section: string
  detail: string
  heading?: string
}

const norm = (s: string) => s.toLowerCase()

function search(index: IndexEntry[], query: string): Result[] {
  const q = norm(query.trim())
  if (!q) return []
  const terms = q.split(/\s+/)
  const scored: { score: number; result: Result }[] = []

  for (const entry of index) {
    const title = norm(entry.title)
    const desc = norm(entry.description)
    const text = norm(entry.text)
    const heads = entry.headings.map((h) => norm(h.text))
    const haystack = [title, desc, text, ...heads].join(' ')
    if (!terms.every((t) => haystack.includes(t))) continue

    let score = 0
    if (title.includes(q)) score += 30
    if (title.replace(/[<>()]/g, '').startsWith(q)) score += 12
    for (const t of terms) {
      if (title.includes(t)) score += 8
      if (heads.some((h) => h.includes(t))) score += 4
      if (desc.includes(t)) score += 2
      if (text.includes(t)) score += 1
    }

    const headingIndex = heads.findIndex((h) => h.includes(q) || h.includes(terms[0]!))
    const heading = headingIndex >= 0 ? entry.headings[headingIndex] : undefined
    const textHit = text.indexOf(terms[0]!)
    const snippet =
      textHit >= 0
        ? `${textHit > 40 ? '…' : ''}${entry.text.slice(Math.max(0, textHit - 40), textHit + 90).trim()}…`
        : entry.description

    scored.push({
      score,
      result: {
        key: entry.href,
        href: heading && !title.includes(q) ? `${entry.href}#${heading.slug}` : entry.href,
        title: entry.title,
        section: entry.section,
        heading: heading && !title.includes(q) ? heading.text : undefined,
        detail: entry.description || snippet,
      },
    })
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((s) => s.result)
}

export function SearchDialog({ indexUrl }: { indexUrl: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [index, setIndex] = useState<IndexEntry[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const listId = useId()

  const load = useCallback(() => {
    if (index || failed) return
    fetch(indexUrl)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: IndexEntry[]) => setIndex(data))
      .catch(() => setFailed(true))
  }, [index, failed, indexUrl])

  const open = useCallback(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    load()
    dialog.showModal()
    requestAnimationFrame(() => inputRef.current?.select())
  }, [load])

  const close = useCallback(() => dialogRef.current?.close(), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = target?.closest('input, textarea, [contenteditable="true"]')
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        open()
      }
    }
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement | null)?.closest('[data-search-open]')) open()
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [open])

  const results = useMemo(() => (index ? search(index, query) : []), [index, query])

  useEffect(() => setActive(0), [query])

  const onInputKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault()
      window.location.href = results[active].href
      close()
    }
  }

  useEffect(() => {
    document.getElementById(`${listId}-${String(active)}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, listId])

  const hasQuery = query.trim().length > 0

  return (
    <dialog
      ref={dialogRef}
      className="search-dialog"
      aria-label="Search documentation"
      onClick={(e) => {
        if (e.target === dialogRef.current) close()
      }}
    >
      <div className="search-panel">
        <div className="search-field">
          <MagnifyingGlassIcon size={20} weight="bold" aria-hidden="true" />
          <label htmlFor={`${listId}-input`} className="visually-hidden">
            Search docs
          </label>
          <input
            ref={inputRef}
            id={`${listId}-input`}
            type="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Fragment, themes, export…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={results.length ? `${listId}-${String(active)}` : undefined}
          />
          <button type="button" className="icon-btn" onClick={close} aria-label="Close search">
            <XIcon size={18} />
          </button>
        </div>

        <div className="search-body">
          {failed ? (
            <p className="search-note">The search index did not load. Check your connection and try again.</p>
          ) : !index ? (
            <div className="search-skeleton" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          ) : !hasQuery ? (
            <p className="search-note">Search guides, API reference and examples by name or keyword.</p>
          ) : results.length === 0 ? (
            <p className="search-note">
              Nothing matches “{query.trim()}”. Try a component name such as <code>Fragment</code>.
            </p>
          ) : (
            <ul id={listId} role="listbox" className="search-results" aria-label="Results">
              {results.map((r, i) => (
                <li key={r.key} id={`${listId}-${String(i)}`} role="option" aria-selected={i === active}>
                  <a href={r.href} onMouseEnter={() => setActive(i)} onClick={close}>
                    <span className="search-result-top">
                      <span className="search-result-title">{r.title}</span>
                      <span className="search-result-section">{r.section}</span>
                    </span>
                    {r.heading && (
                      <span className="search-result-heading">
                        <HashIcon size={13} weight="bold" aria-hidden="true" />
                        {r.heading}
                      </span>
                    )}
                    {r.detail && <span className="search-result-detail">{r.detail}</span>}
                    <ArrowElbowDownLeftIcon className="search-result-enter" size={16} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  )
}
