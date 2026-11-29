import { getCollection, type CollectionEntry } from 'astro:content'

export interface NavLink {
  kind: 'link'
  id: string
  label: string
  href: string
  code: boolean
}

export interface NavGroup {
  kind: 'group'
  label: string
  code: boolean
  items: NavItem[]
}

export type NavItem = NavLink | NavGroup

export interface NavSection {
  key: 'guide' | 'api' | 'examples'
  label: string
  /** Where the header tab for this section points. */
  href: string
  items: NavItem[]
}

const GUIDE = [
  'guide/getting-started',
  'guide/core-concepts',
  'guide/writing-slides',
  'guide/components',
  'guide/themes',
  'guide/deployment',
]

const EXAMPLES = [
  'examples/basic',
  'examples/code-stepper',
  'examples/diagram-stepper',
  'examples/motion',
  'examples/themed',
]

const PACKAGES = [
  'core',
  'components',
  'viewer',
  'themes',
  'cli',
  'plugin-shiki',
  'plugin-mermaid',
  'plugin-motion',
]

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/')

export const href = (id: string) => (id === '' ? base : `${base}${id}/`)

/** Identifiers, components and commands read better in mono. */
export const isCodeLabel = (label: string) =>
  /^[<@]|\(\)$|^react-slides |^[a-z]+[A-Z]|^[A-Z][a-z]+[A-Z]/.test(label)

const humanize = (segment: string) =>
  segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ')

function link(entry: CollectionEntry<'docs'>, label = entry.data.title): NavLink {
  return { kind: 'link', id: entry.id, label, href: href(entry.id), code: isCodeLabel(label) }
}

/** Mirrors the folder layout under `docs/<pkg>/` into a nested group tree. */
function autogenerate(pkg: string, entries: CollectionEntry<'docs'>[]): NavItem[] {
  const prefix = `docs/${pkg}`
  type Tree = { links: [string, NavLink][]; groups: Map<string, Tree> }
  const root: Tree = { links: [], groups: new Map() }
  let overview: NavLink | undefined

  for (const entry of entries) {
    if (entry.id === prefix) {
      overview = link(entry, 'Overview')
      continue
    }
    if (!entry.id.startsWith(`${prefix}/`)) continue
    const segments = entry.id.slice(prefix.length + 1).split('/')
    const leaf = segments.pop()!
    let node = root
    for (const segment of segments) {
      if (!node.groups.has(segment)) node.groups.set(segment, { links: [], groups: new Map() })
      node = node.groups.get(segment)!
    }
    node.links.push([leaf, link(entry)])
  }

  const flatten = (tree: Tree): NavItem[] => [
    ...tree.links.sort(([a], [b]) => a.localeCompare(b)).map(([, l]) => l),
    ...[...tree.groups.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([segment, sub]): NavGroup => ({
        kind: 'group',
        label: humanize(segment),
        code: false,
        items: flatten(sub),
      })),
  ]

  return [...(overview ? [overview] : []), ...flatten(root)]
}

export async function getNav(): Promise<NavSection[]> {
  const entries = await getCollection('docs')
  const byId = new Map(entries.map((e) => [e.id, e]))
  const pick = (ids: string[]) =>
    ids.flatMap((id) => {
      const entry = byId.get(id)
      return entry ? [link(entry)] : []
    })

  return [
    { key: 'guide', label: 'Guide', href: href(GUIDE[0]!), items: pick(GUIDE) },
    {
      key: 'api',
      label: 'API',
      href: href('docs/core'),
      items: PACKAGES.map(
        (pkg): NavGroup => ({
          kind: 'group',
          label: pkg,
          code: true,
          items: autogenerate(pkg, entries),
        }),
      ).filter((g) => g.items.length > 0),
    },
    { key: 'examples', label: 'Examples', href: href(EXAMPLES[0]!), items: pick(EXAMPLES) },
  ]
}

export function flattenNav(sections: NavSection[]): NavLink[] {
  const walk = (items: NavItem[]): NavLink[] =>
    items.flatMap((item) => (item.kind === 'link' ? [item] : walk(item.items)))
  return sections.flatMap((s) => walk(s.items))
}

export function sectionOf(id: string): NavSection['key'] {
  if (id.startsWith('docs/')) return 'api'
  if (id.startsWith('examples/')) return 'examples'
  return 'guide'
}

/** True when the group (or any nested group) contains the current page. */
export function groupContains(group: NavGroup, id: string): boolean {
  return group.items.some((item) =>
    item.kind === 'link' ? item.id === id : groupContains(item, id),
  )
}
