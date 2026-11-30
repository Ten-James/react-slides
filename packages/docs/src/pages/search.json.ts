import type { APIRoute } from 'astro'
import { getCollection, render } from 'astro:content'
import { href, sectionOf } from '~/lib/nav'
import { getApiLinks } from '~/lib/api-links'

const SECTION_LABEL = { guide: 'Guide', api: 'API', examples: 'Examples' } as const

/** Rough MDX to plain text: drops imports, JSX, code fences and markdown syntax. */
function plain(body: string): string {
  return body
    .replace(/^import .*$/gm, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[A-Z][\s\S]*?\/>/g, ' ')
    .replace(/<\/?[^>]+>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 4000)
}

export const GET: APIRoute = async () => {
  const entries = await getCollection('docs')
  const index = await Promise.all(
    entries.map(async (entry) => {
      const { headings } = await render(entry)
      return {
        href: href(entry.id),
        title: entry.data.title,
        section: SECTION_LABEL[sectionOf(entry.id)],
        description: entry.data.description ?? '',
        headings: headings.filter((h) => h.depth <= 3).map((h) => ({ text: h.text, slug: h.slug })),
        text: plain(entry.body ?? ''),
      }
    }),
  )
  const { pages } = await getApiLinks()
  const reference = pages.map(({ id, entry }) => ({
    href: href(id),
    title: entry.name,
    section: 'API',
    description: entry.doc,
    headings: [],
    text: [entry.signature, ...(entry.members ?? []).map((m) => `${m.name} ${m.doc}`)].join(' '),
  }))
  return new Response(JSON.stringify([...index, ...reference]), {
    headers: { 'Content-Type': 'application/json' },
  })
}
