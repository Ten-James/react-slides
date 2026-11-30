import { getCollection, render } from 'astro:content'
import { getApi, type ApiEntry } from './api-extract.mjs'
import { href } from './paths'

/** Where an API name is documented. */
export interface ApiLink {
  href: string
  /** True when the target is a generated reference page. */
  generated: boolean
}

/** A generated reference page for an export with no hand-written page. */
export interface ReferencePage {
  id: string
  /** Route params for src/pages/docs/[pkg]/reference/[name].astro */
  pkgDir: string
  slug: string
  entry: ApiEntry
  /** Hand-written pages that mention the name in a code block (e.g. a Types page). */
  alsoOn: { title: string; href: string }[]
}

export interface ApiLinks {
  links: Map<string, ApiLink>
  pages: ReferencePage[]
  /** Entries whose signature or member types mention each name. */
  usedBy: Map<string, ApiEntry[]>
}

/** `<Fragment>` / `usePresentation()` titles and headings -> the bare name. */
const bare = (text: string) => text.trim().replace(/^</, '').replace(/\s*\/?>$/, '').replace(/\(\)$/, '')

export const kebab = (name: string) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()

/** Names that live on a page without being its title. */
const CLI_PAGES: Record<string, string[]> = {
  'docs/cli/commands/dev': ['dev', 'DevOptions'],
  'docs/cli/commands/build': ['build', 'BuildOptions'],
  'docs/cli/commands/preview': ['preview', 'PreviewOptions'],
  'docs/cli/commands/init': ['init', 'InitOptions'],
  'docs/cli/commands/export': ['exportPresentation', 'ExportOptions'],
  'docs/cli/config': ['defineConfig', 'ReactSlidesConfig'],
}

let cache: Promise<ApiLinks> | undefined

/** Resolves every public API name to a page; cached for the whole build. */
export function getApiLinks(): Promise<ApiLinks> {
  cache ??= build()
  return cache
}

async function build(): Promise<ApiLinks> {
  const pages = (await getCollection('docs')).filter((p) => p.id.startsWith('docs/'))
  const api = getApi()
  const links = new Map<string, ApiLink>()
  const set = (name: string, target: string) => {
    if (!links.has(name)) links.set(name, { href: target, generated: false })
  }

  // 1. Dedicated pages: by title, `XProps` on the `<X>` page, CLI command and config pages
  const byTitle = new Map(pages.map((p) => [bare(p.data.title), p]))
  for (const entry of api) {
    const page = byTitle.get(entry.name) ?? byTitle.get(entry.name.replace(/Props$/, ''))
    if (page) set(entry.name, href(page.id))
  }
  for (const [id, names] of Object.entries(CLI_PAGES)) {
    if (pages.some((p) => p.id === id)) names.forEach((n) => set(n, href(id)))
  }

  // 2. A section titled exactly with the name, e.g. `## dark` on Built-in themes
  const names = new Set(api.map((e) => e.name))
  for (const page of pages) {
    const { headings } = await render(page)
    for (const h of headings) {
      const name = bare(h.text)
      if (names.has(name)) set(name, `${href(page.id)}#${h.slug}`)
    }
  }

  // 3. Everything else gets a generated reference page
  const declaredIn = (name: string) =>
    pages.filter((p) => new RegExp(`\\b(interface|type|const|function)\\s+${name}\\b`).test(p.body ?? ''))
  const generated: ReferencePage[] = []
  for (const entry of api) {
    if (links.has(entry.name)) continue
    const pkgDir = entry.pkg.replace('@react-slides/', '')
    const slug = kebab(entry.name)
    const id = `docs/${pkgDir}/reference/${slug}`
    links.set(entry.name, { href: href(id), generated: true })
    generated.push({
      id,
      pkgDir,
      slug,
      entry,
      alsoOn: declaredIn(entry.name).map((p) => ({ title: p.data.title, href: href(p.id) })),
    })
  }

  // Reverse index: who mentions each name in a signature or member type
  const usedBy = new Map<string, ApiEntry[]>()
  const typeTexts = (entry: ApiEntry) => {
    const out = [entry.signature]
    const walk = (ms: ApiEntry['members']) =>
      ms?.forEach((m) => {
        out.push(m.type)
        walk(m.members)
      })
    walk(entry.members)
    return out.join(' ')
  }
  for (const entry of api) {
    const text = typeTexts(entry)
    for (const word of new Set(text.match(/[A-Za-z_$][\w$]*/g) ?? [])) {
      if (word === entry.name || !names.has(word)) continue
      const list = usedBy.get(word) ?? []
      list.push(entry)
      usedBy.set(word, list)
    }
  }

  return { links, pages: generated, usedBy }
}
