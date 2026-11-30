import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'
import { getApi } from '~/lib/api-extract.mjs'
import { getApiLinks } from '~/lib/api-links'

/** `<Fragment>` / `usePresentation()` page titles -> the symbol they document. */
const symbolOfTitle = (title: string) => title.replace(/^</, '').replace(/>$/, '').replace(/\(\)$/, '')

/** First prose paragraph of an MDX page, as plain text. */
function intro(body: string): string {
  const blocks = body
    .replace(/^import .*$/gm, '')
    .replace(/```[\s\S]*?```/g, '\n\n')
    .split(/\n\s*\n/)
    .map((b) => b.trim())
  const first = blocks.find((b) => b && !/^[<#|{-]/.test(b) && !b.startsWith('```'))
  return (first ?? '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Prop descriptions from `<ApiTable rows={[{ name: "x", ..., description: "..." }]}>`. */
function tableDocs(body: string): Map<string, string> {
  const docs = new Map<string, string>()
  for (const m of body.matchAll(/\{\s*name:\s*"([^"]+)"[^{}]*?description:\s*"((?:[^"\\]|\\.)*)"/g)) {
    docs.set(m[1]!, m[2]!.replace(/\\"/g, '"'))
  }
  return docs
}

export const GET: APIRoute = async () => {
  const pages = await getCollection('docs')
  const bySymbol = new Map(
    pages.filter((p) => p.id.startsWith('docs/')).map((p) => [symbolOfTitle(p.data.title), p]),
  )

  const { links } = await getApiLinks()
  const entries = getApi().map((entry) => {
    // `FragmentProps` documents on the `<Fragment>` page
    const page = bySymbol.get(entry.name) ?? bySymbol.get(entry.name.replace(/Props$/, ''))
    const link = links.get(entry.name)
    const table = page ? tableDocs(page.body ?? '') : new Map<string, string>()
    const members = entry.members?.map((m) => (m.doc || !table.has(m.name) ? m : { ...m, doc: table.get(m.name)! }))
    return {
      ...entry,
      doc: entry.doc || page?.data.description || (page ? intro(page.body ?? '') : ''),
      members,
      href: link?.href ?? '',
      hrefLabel: link?.generated ? 'Open reference' : 'Open docs',
    }
  })

  return new Response(JSON.stringify(entries), { headers: { 'Content-Type': 'application/json' } })
}
