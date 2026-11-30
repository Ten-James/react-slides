import type { ApiLink } from './api-links'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${String(c.charCodeAt(0))};`)

/** Type text as HTML; names with a docs page become links that also open the type popover. */
export function typeHtml(text: string, links: Map<string, ApiLink>, self?: string): string {
  return text.replace(/([A-Za-z_$][\w$]*)|([^A-Za-z_$]+)/g, (_, word: string | undefined, other: string | undefined) => {
    if (other) return esc(other)
    const link = word && word !== self ? links.get(word) : undefined
    return link ? `<a class="api-ref t-link" data-api="${word}" href="${esc(link.href)}">${word}</a>` : esc(word ?? '')
  })
}
