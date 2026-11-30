// Build-time API index: reads every package's public exports with the
// TypeScript compiler and describes each one (kind, signature, members, JSDoc).
// Used by the markdown plugins (names only) and by /api.json (full entries).

import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const PACKAGES = ['core', 'components', 'viewer', 'themes', 'cli', 'plugin-shiki', 'plugin-mermaid', 'plugin-motion']
const MAX_DEPTH = 2

/**
 * @typedef {{ name: string, type: string, optional: boolean, doc: string, default?: string, members?: Member[] }} Member
 * @typedef {{ name: string, pkg: string, kind: string, doc: string, signature: string, membersLabel?: string, members?: Member[] }} ApiEntry
 */

/** @type {ApiEntry[] | undefined} */
let cache

/** @returns {ApiEntry[]} */
export function getApi() {
  cache ??= extract()
  return cache
}

/** @type {Set<string> | undefined} */
let names

export function getApiNames() {
  names ??= new Set(getApi().map((e) => e.name))
  return names
}

function findRoot() {
  let dir = process.cwd()
  while (!fs.existsSync(path.join(dir, 'pnpm-workspace.yaml'))) {
    const parent = path.dirname(dir)
    if (parent === dir) throw new Error('api-extract: workspace root not found')
    dir = parent
  }
  return dir
}

const flat = (text) => text.replace(/\s+/g, ' ').trim()

function extract() {
  const root = findRoot()
  const files = PACKAGES.map((p) => path.join(root, 'packages', p, 'src', 'index.ts')).filter((f) => fs.existsSync(f))
  const base = JSON.parse(fs.readFileSync(path.join(root, 'tsconfig.base.json'), 'utf8')).compilerOptions
  const { options } = ts.convertCompilerOptionsFromJson(
    { ...base, noEmit: true, declaration: false, declarationMap: false, sourceMap: false },
    root,
  )
  const program = ts.createProgram(files, options)
  const checker = program.getTypeChecker()

  /** @type {ApiEntry[]} */
  const out = []
  const seen = new Set()
  for (const file of files) {
    const sf = program.getSourceFile(file)
    const mod = sf && checker.getSymbolAtLocation(sf)
    if (!mod) continue
    const pkg = `@react-slides/${path.basename(path.dirname(path.dirname(file)))}`
    for (const exported of checker.getExportsOfModule(mod)) {
      if (seen.has(exported.name)) continue
      const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported
      const entry = describe(symbol, exported.name, pkg, checker)
      if (entry) {
        out.push(entry)
        seen.add(exported.name)
      }
    }
  }
  return out
}

/** @param {ts.Symbol} symbol @param {ts.TypeChecker} checker */
function docOf(symbol, checker) {
  // Code fences in JSDoc are examples; the popover shows prose only.
  return flat(ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/```[\s\S]*?```/g, ''))
}

/** Authored type text for a member; methods become arrow signatures. */
function memberTypeText(decl, type, checker) {
  if (decl && (ts.isMethodSignature(decl) || ts.isMethodDeclaration(decl))) {
    const params = decl.parameters.map((p) => p.getText()).join(', ')
    return `(${params}) => ${decl.type ? decl.type.getText() : 'void'}`
  }
  if (decl && 'type' in decl && decl.type) return decl.type.getText()
  return checker.typeToString(type)
}

/** @param {ts.Symbol} symbol */
function tag(symbol, name) {
  const t = symbol.getJsDocTags().find((x) => x.name === name)
  return t ? flat(ts.displayPartsToString(t.text ?? [])) : undefined
}

/** Only expand object types declared in this repo (not React, DOM, csstype...). */
function expandable(type, checker) {
  let t = type.getNonNullableType()
  if (t.symbol?.name === 'Array' || t.symbol?.name === 'ReadonlyArray') {
    t = checker.getTypeArguments(t)[0]
  }
  if (!t || !(t.flags & ts.TypeFlags.Object) || t.getCallSignatures().length > 0) return undefined
  const s = t.aliasSymbol ?? t.getSymbol()
  const file = s?.declarations?.[0]?.getSourceFile().fileName ?? ''
  if (!file.includes(`${path.sep}packages${path.sep}`) || file.includes('node_modules')) return undefined
  return t
}

/** @returns {Member[]} */
function membersOf(type, checker, depth) {
  return checker
    .getPropertiesOfType(type)
    .filter((p) => !p.getJsDocTags().some((t) => t.name === 'internal'))
    .map((p) => {
      const decl = p.valueDeclaration ?? p.declarations?.[0]
      const pType = decl ? checker.getTypeOfSymbolAtLocation(p, decl) : checker.getDeclaredTypeOfSymbol(p)
      const typeText = memberTypeText(decl, pType, checker)
      const target = depth < MAX_DEPTH ? expandable(pType, checker) : undefined
      const children = target ? membersOf(target, checker, depth + 1) : undefined
      return {
        name: p.name,
        type: flat(typeText),
        optional: (p.flags & ts.SymbolFlags.Optional) !== 0,
        doc: docOf(p, checker),
        default: tag(p, 'default'),
        members: children?.length ? children : undefined,
      }
    })
}

function typeParams(decl) {
  return decl.typeParameters?.length ? `<${decl.typeParameters.map((t) => t.getText()).join(', ')}>` : ''
}

/** @returns {ApiEntry | null} */
function describe(symbol, name, pkg, checker) {
  const decl = symbol.declarations?.[0]
  if (!decl) return null
  const doc = docOf(symbol, checker)
  const base = { name, pkg, doc }

  if (ts.isInterfaceDeclaration(decl)) {
    const heritage = decl.heritageClauses?.map((h) => h.getText()).join(' ')
    const members = membersOf(checker.getDeclaredTypeOfSymbol(symbol), checker, 0)
    return {
      ...base,
      kind: 'interface',
      signature: `interface ${name}${typeParams(decl)}${heritage ? ` ${flat(heritage)}` : ''}`,
      membersLabel: 'Members',
      members,
    }
  }

  if (ts.isTypeAliasDeclaration(decl)) {
    const literal = ts.isTypeLiteralNode(decl.type)
    return {
      ...base,
      kind: 'type',
      signature: literal ? `type ${name}${typeParams(decl)} = { … }` : `type ${name}${typeParams(decl)} = ${flat(decl.type.getText())}`,
      membersLabel: literal ? 'Members' : undefined,
      members: literal ? membersOf(checker.getTypeAtLocation(decl.type), checker, 0) : undefined,
    }
  }

  if (ts.isClassDeclaration(decl)) {
    return { ...base, kind: 'class', signature: `class ${name}${typeParams(decl)}` }
  }

  const type = checker.getTypeOfSymbolAtLocation(symbol, decl)
  const sig = type.getCallSignatures()[0]
  if (!sig) {
    return { ...base, kind: 'const', signature: `const ${name}: ${checker.typeToString(type)}` }
  }

  const fn = ts.isFunctionDeclaration(decl)
    ? decl
    : ts.isVariableDeclaration(decl) && decl.initializer && ts.isFunctionLike(decl.initializer)
      ? decl.initializer
      : undefined
  const params = sig.getParameters().map((p) => {
    const pd = p.valueDeclaration
    const pName = p.name.startsWith('__') ? (/^[A-Z]/.test(name) ? 'props' : 'options') : p.name
    const optional = pd && ts.isParameter(pd) && (pd.questionToken || pd.initializer) ? '?' : ''
    const pType = pd && ts.isParameter(pd) && pd.type ? pd.type.getText() : checker.typeToString(checker.getTypeOfSymbolAtLocation(p, decl))
    return `${pName}${optional}: ${flat(pType)}`
  })
  const returns = fn?.type ? fn.type.getText() : checker.typeToString(sig.getReturnType())
  const kind = /^use[A-Z]/.test(name) ? 'hook' : /^[A-Z]/.test(name) ? 'component' : 'function'

  // Components and option-taking functions expand their first parameter; hooks expand what they return.
  const firstParam = sig.getParameters()[0]
  const expandFrom =
    kind === 'hook'
      ? expandable(sig.getReturnType(), checker)
      : firstParam
        ? expandable(checker.getTypeOfSymbolAtLocation(firstParam, decl), checker)
        : undefined

  return {
    ...base,
    kind,
    signature: `function ${name}${typeParams(fn ?? decl)}(${params.join(', ')}): ${flat(returns)}`,
    ...(expandFrom
      ? {
          membersLabel: kind === 'component' ? 'Props' : kind === 'hook' ? 'Returns' : 'Options',
          members: membersOf(expandFrom, checker, 0),
        }
      : {}),
  }
}
