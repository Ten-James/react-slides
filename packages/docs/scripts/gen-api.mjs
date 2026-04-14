#!/usr/bin/env node
// Generate type-reference Markdown for each public package via typedoc.
// Output lands in src/content/docs/api/generated/<pkg>/ — Starlight picks it
// up automatically through the autogenerate sidebar entry.

import { mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Application, TSConfigReader } from 'typedoc'

const here = dirname(fileURLToPath(import.meta.url))
const docsRoot = resolve(here, '..')
const repoRoot = resolve(docsRoot, '..', '..')
const outRoot = resolve(docsRoot, 'src/content/docs/api/generated')

const PACKAGES = [
  'core',
  'components',
  'viewer',
  'themes',
  'plugin-motion',
  'plugin-shiki',
  'plugin-mermaid',
  'cli',
]

if (existsSync(outRoot)) {
  rmSync(outRoot, { recursive: true, force: true })
}
mkdirSync(outRoot, { recursive: true })

for (const pkg of PACKAGES) {
  const pkgRoot = resolve(repoRoot, 'packages', pkg)
  const entryPoint = resolve(pkgRoot, 'src/index.ts')
  const tsconfig = resolve(pkgRoot, 'tsconfig.json')
  const out = resolve(outRoot, pkg)

  if (!existsSync(entryPoint)) {
    console.warn(`[gen-api] Skipping ${pkg} — no src/index.ts at ${entryPoint}`)
    continue
  }

  console.log(`[gen-api] ${pkg} → ${out}`)

  try {
    const app = await Application.bootstrapWithPlugins(
      {
        entryPoints: [entryPoint],
        tsconfig,
        outputs: [{ name: 'markdown', path: out }],
        plugin: ['typedoc-plugin-markdown'],
        readme: 'none',
        skipErrorChecking: true,
        excludePrivate: true,
        excludeInternal: true,
        hideGenerator: true,
        gitRevision: 'main',
      },
      [new TSConfigReader()],
    )

    const project = await app.convert()
    if (!project) {
      console.warn(`[gen-api] ${pkg}: typedoc returned no project`)
      continue
    }
    await app.generateOutputs(project)

    // Lowercase filenames + rename README.md → index.md so Astro slugs match typedoc's links.
    await normalizeTree(out)
    // Rewrite .md links inside content to lowercased slug paths Starlight can resolve.
    await rewriteLinks(out)
    // Add Starlight frontmatter to every generated md file so they render as docs pages.
    await stampFrontmatter(out, pkg)
  } catch (err) {
    console.error(`[gen-api] ${pkg} failed:`, err)
  }
}

async function stampFrontmatter(dir, pkg) {
  const { readdir, readFile, writeFile, stat } = await import('node:fs/promises')
  const entries = await readdir(dir)
  for (const entry of entries) {
    const full = resolve(dir, entry)
    const s = await stat(full)
    if (s.isDirectory()) {
      await stampFrontmatter(full, pkg)
      continue
    }
    if (!entry.endsWith('.md')) continue
    const raw = await readFile(full, 'utf8')
    if (raw.startsWith('---\n')) continue // already has frontmatter

    const baseName = entry.replace(/\.md$/, '')
    const title = `${pkg} · ${baseName}`
    const body = `---\ntitle: ${JSON.stringify(title)}\neditUrl: false\n---\n\n${raw}`
    await writeFile(full, body, 'utf8')
  }

  // Drop a synthetic index page if typedoc didn't produce one
  const indexPath = resolve(dir, 'index.md')
  if (!existsSync(indexPath)) {
    const body = `---\ntitle: "${pkg} · types"\neditUrl: false\n---\n\nGenerated TypeScript reference for \`@react-slides/${pkg}\`.\n`
    writeFileSync(indexPath, body)
  }
}

// Rename every file/dir to lowercase and README.md → index.md so Astro's lowercased
// slugs line up with the link targets typedoc emits (after rewriteLinks normalizes them).
async function normalizeTree(dir) {
  const { readdir, rename, stat } = await import('node:fs/promises')
  const entries = await readdir(dir)
  for (const entry of entries) {
    const full = resolve(dir, entry)
    const s = await stat(full)
    if (s.isDirectory()) {
      const lower = entry.toLowerCase()
      let target = full
      if (lower !== entry) {
        target = resolve(dir, lower)
        await rename(full, target)
      }
      await normalizeTree(target)
      continue
    }
    if (!entry.endsWith('.md')) continue
    const lower = entry === 'README.md' ? 'index.md' : entry.toLowerCase()
    if (lower === entry) continue
    await rename(full, resolve(dir, lower))
  }
}

// Rewrite inline markdown links `](path.md)` → `](lowercased-path)` and drop README.md
// so Starlight's relative-link resolver matches the on-disk slugs.
async function rewriteLinks(dir) {
  const { readdir, readFile, writeFile, stat } = await import('node:fs/promises')
  const entries = await readdir(dir)
  for (const entry of entries) {
    const full = resolve(dir, entry)
    const s = await stat(full)
    if (s.isDirectory()) {
      await rewriteLinks(full)
      continue
    }
    if (!entry.endsWith('.md')) continue
    const raw = await readFile(full, 'utf8')
    const next = raw.replace(/\]\(([^)\s]+?\.md)(#[^)]*)?\)/g, (_m, target, hash = '') => {
      const hasScheme = /^[a-z]+:/i.test(target)
      if (hasScheme) return `](${target}${hash})`
      const segments = target.split('/').map((seg) => seg.toLowerCase())
      const last = segments.pop().replace(/\.md$/, '')
      if (last === 'readme') {
        const parent = segments.join('/') || '.'
        return `](${parent}/${hash})`
      }
      segments.push(last)
      return `](${segments.join('/')}${hash})`
    })
    if (next !== raw) await writeFile(full, next, 'utf8')
  }
}

// Drop a top-level index for the generated section
writeFileSync(
  resolve(outRoot, 'index.md'),
  `---\ntitle: Generated reference\neditUrl: false\n---\n\nFull TypeScript signatures generated from each package's \`src/index.ts\`. Hand-written API pages live one level up — these are the source of truth for exact types.\n`,
)

console.log('[gen-api] done.')
