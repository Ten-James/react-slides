// Checks the public packages as they would be published. Run after `pnpm build`.
//
// For every public workspace package, `pnpm pack` it and verify that:
//   - it declares an entry point (`exports` or `main`), and every file that
//     `exports`, `main`, `types` and `bin` point to is in the tarball;
//   - no `workspace:` specifier is left in the packed manifest;
//   - every @react-slides/* dependency / peer range in the packed manifest
//     accepts the current workspace version of that package.
//
// With --registry, also check the versions that are already on npm: if a
// package's current version is published with @react-slides/* ranges that
// exclude the workspace versions (e.g. plugin-shiki@0.1.0 with a peer on
// core "0.0.3" while core is 0.1.0), that package needs a version bump so it
// is republished with the release. Otherwise npm installs fail with ERESOLVE.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import semver from 'semver'

const root = fileURLToPath(new URL('..', import.meta.url))
const checkRegistry = process.argv.includes('--registry')
const SCOPE = '@react-slides/'
const DEP_FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies']

const errors = []

function run(command, args, options = {}) {
  return execFileSync(command, args, { cwd: root, encoding: 'utf8', ...options })
}

const packages = JSON.parse(run('pnpm', ['ls', '-r', '--depth', '-1', '--json']))
  .filter((pkg) => pkg.name?.startsWith(SCOPE) && !pkg.private)
  .sort((a, b) => a.name.localeCompare(b.name))
const workspaceVersions = new Map(packages.map((pkg) => [pkg.name, pkg.version]))

/** Every file path an entry-point field refers to (exports patterns are skipped). */
function entryPoints(manifest) {
  const targets = []
  const collect = (value) => {
    if (typeof value === 'string') targets.push(value)
    else if (value && typeof value === 'object') Object.values(value).forEach(collect)
  }
  collect(manifest.exports)
  collect(manifest.bin)
  for (const field of ['main', 'module', 'types', 'typings']) collect(manifest[field])
  return targets
    .filter((target) => !target.includes('*'))
    .map((target) => `package/${path.posix.normalize(target)}`)
}

/** Check the @react-slides/* ranges of a manifest against the workspace versions. */
function checkInternalRanges(manifest, describe) {
  for (const field of DEP_FIELDS) {
    for (const [dep, range] of Object.entries(manifest[field] ?? {})) {
      if (range.startsWith('workspace:')) {
        errors.push(`${describe}: ${field} ${dep}@"${range}" was not replaced on pack`)
        continue
      }
      if (!dep.startsWith(SCOPE)) continue

      const version = workspaceVersions.get(dep)
      if (!version) {
        errors.push(`${describe}: ${field} ${dep} is not a public workspace package`)
      } else if (!semver.satisfies(version, range)) {
        errors.push(
          `${describe}: ${field} ${dep}@"${range}" excludes the workspace version ${version}`,
        )
      }
    }
  }
}

/** The published manifest of name@version, or undefined if it isn't on the registry. */
function publishedManifest(name, version) {
  let output
  try {
    output = run('npm', ['view', `${name}@${version}`, '--json'], {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
  } catch (error) {
    if (JSON.parse(error.stdout || '{}').error?.code === 'E404') return undefined
    throw error
  }
  return output.trim() ? JSON.parse(output) : undefined
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'react-slides-pack-'))
try {
  for (const pkg of packages) {
    const id = `${pkg.name}@${pkg.version}`
    const packOutput = run('pnpm', ['pack', '--pack-destination', tmp], { cwd: pkg.path })
    const tarball = packOutput.trim().split('\n').at(-1).trim()
    const files = new Set(run('tar', ['-tzf', tarball]).split('\n'))
    const manifest = JSON.parse(run('tar', ['-xzOf', tarball, 'package/package.json']))

    if (!manifest.exports && !manifest.main) {
      errors.push(`${id}: no "exports" or "main" field, so it cannot be imported`)
    }
    for (const file of entryPoints(manifest)) {
      if (!files.has(file)) {
        errors.push(
          `${id}: ${file.slice('package/'.length)} is referenced but not in the tarball (run \`pnpm build\` first)`,
        )
      }
    }
    checkInternalRanges(manifest, `${id} (packed)`)
    console.log(`checked ${id}`)
  }

  if (checkRegistry) {
    for (const pkg of packages) {
      const id = `${pkg.name}@${pkg.version}`
      const published = publishedManifest(pkg.name, pkg.version)
      if (!published) {
        console.log(`${id} is not published yet`)
        continue
      }
      checkInternalRanges(published, `${id} (published)`)
      console.log(`checked published ${id}`)
    }
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true })
}

if (errors.length > 0) {
  console.error(`\n${errors.length} problem(s):`)
  for (const error of errors) console.error(`  - ${error}`)
  if (errors.some((error) => error.includes('(published)'))) {
    console.error(
      '\nA published version that excludes the workspace version of an internal\n' +
        'dependency must be bumped, so it is republished with this release.',
    )
  }
  process.exit(1)
}
console.log('\nAll package manifests are consistent.')
