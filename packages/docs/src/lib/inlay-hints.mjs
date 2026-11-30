// Shiki transformer: gray inferred-type hints after variables assigned from a
// call, e.g. `const { slideIndex } = usePresentation()` shows `slideIndex: number`.
// Types come from the TypeScript checker run over each snippet, with the
// workspace packages resolved from node_modules.

import path from 'node:path'
import ts from 'typescript'
import { getApi } from './api-extract.mjs'

const EXT = { ts: '.ts', typescript: '.ts', tsx: '.tsx' }
const REACT_NAMES = ['useState', 'useEffect', 'useMemo', 'useCallback', 'useRef', 'useContext', 'useReducer']
const MAX_HINT = 48

let state

function setup() {
  const options = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    types: [],
    lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'],
  }
  const base = ts.createCompilerHost(options)
  const virtual = new Map()
  const parsed = new Map()
  const host = {
    ...base,
    fileExists: (f) => virtual.has(f) || base.fileExists(f),
    readFile: (f) => virtual.get(f) ?? base.readFile(f),
    getSourceFile: (f, lang, onError) => {
      if (virtual.has(f)) return ts.createSourceFile(f, virtual.get(f), lang, true)
      // lib and node_modules files never change during a build; parse them once
      if (!parsed.has(f)) parsed.set(f, base.getSourceFile(f, lang, onError))
      return parsed.get(f)
    },
  }
  const pkgOf = new Map(getApi().map((e) => [e.name, e.pkg]))
  for (const name of REACT_NAMES) pkgOf.set(name, 'react')
  return { options, host, virtual, pkgOf, program: undefined, n: 0 }
}

/** Imports for API names the snippet uses without importing (docs often elide them). */
function header(code, pkgOf) {
  const imported = new Set()
  for (const m of code.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}/g)) {
    m[1].split(',').forEach((part) => imported.add(part.trim().split(/\s+as\s+/).pop()))
  }
  const declared = new Set([...code.matchAll(/\b(?:const|let|function|class)\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]))
  const byPkg = new Map()
  for (const word of new Set(code.match(/[A-Za-z_$][\w$]*/g) ?? [])) {
    const pkg = pkgOf.get(word)
    if (!pkg || imported.has(word) || declared.has(word)) continue
    byPkg.set(pkg, [...(byPkg.get(pkg) ?? []), word])
  }
  return [...byPkg].map(([pkg, names]) => `import { ${names.join(', ')} } from '${pkg}';`).join('')
}

/**
 * Docs snippets often follow a statement with bare JSX on the next line, which
 * TypeScript reads as `call() < tag`. Swap the newline before such a line for
 * `;` (same length, so every offset still matches the original code).
 */
function terminateBeforeJsx(code) {
  return code.replace(/\n(?=[ \t]*<[A-Za-z/>])/g, (nl, offset) => {
    // Only after a finished expression (`foo()`, `x]`, `}`, `name`), never after `(` or `=`
    const before = code.slice(0, offset).trimEnd().slice(-1)
    return /[\w)\]}]/.test(before) ? ';' : nl
  })
}

/** @returns {Map<number, { col: number, text: string }[]>} hints keyed by 1-based line */
function computeHints(code, lang) {
  state ??= setup()
  const prefix = header(code, state.pkgOf)
  const file = path.join(process.cwd(), '.snippets', `snippet-${String(state.n++)}${EXT[lang]}`)
  state.virtual.clear()
  state.virtual.set(file, prefix + terminateBeforeJsx(code))
  state.program = ts.createProgram([file], state.options, state.host, state.program)
  const checker = state.program.getTypeChecker()
  const sf = state.program.getSourceFile(file)
  const hints = new Map()
  if (!sf) return hints

  const add = (nameNode) => {
    const type = checker.getTypeAtLocation(nameNode)
    if (type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) return
    const text = checker.typeToString(type, undefined, ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope)
    if (text.length > MAX_HINT || /\bany\b/.test(text)) return
    const pos = nameNode.getEnd() - prefix.length
    if (pos < 0) return
    const before = code.slice(0, pos)
    const line = before.split('\n').length
    const list = hints.get(line) ?? []
    list.push({ col: pos - before.lastIndexOf('\n') - 1, text })
    hints.set(line, list)
  }

  const fromCall = (init) => {
    let e = init
    while (e && (ts.isAwaitExpression(e) || ts.isParenthesizedExpression(e) || ts.isNonNullExpression(e))) e = e.expression
    return !!e && (ts.isCallExpression(e) || ts.isNewExpression(e))
  }

  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && !node.type && fromCall(node.initializer)) {
      if (ts.isIdentifier(node.name)) add(node.name)
      else
        for (const el of node.name.elements) {
          if (ts.isBindingElement(el) && ts.isIdentifier(el.name)) add(el.name)
        }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return hints
}

const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children })
const text = (value) => ({ type: 'text', value })
const textLength = (node) =>
  node.type === 'text' ? node.value.length : (node.children ?? []).reduce((n, c) => n + textLength(c), 0)

/** Hint type text; API names become popover triggers. */
function hintNode(type, names) {
  const parts = type.split(/([A-Za-z_$][\w$]*)/)
  return el(
    'span',
    { className: ['inlay-hint'] },
    [
      text(': '),
      ...parts.map((part, i) =>
        i % 2 === 1 && names.has(part) ? el('span', { className: ['api-ref'], dataApi: part }, [text(part)]) : text(part),
      ),
    ].filter((n) => n.type !== 'text' || n.value),
  )
}

/** @param {() => Set<string>} getNames */
export function inlayHints(getNames) {
  return {
    name: 'rs-inlay-hints',
    preprocess(code) {
      const lang = String(this.options.lang)
      if (!(lang in EXT) || !/\b(const|let)\b/.test(code)) return
      try {
        this.meta.rsHints = computeHints(code, lang)
      } catch {
        // A snippet the checker can't handle just gets no hints
      }
    },
    line(node, lineNumber) {
      const hints = this.meta.rsHints?.get(lineNumber)
      if (!hints) return
      const names = getNames()
      for (const hint of [...hints].sort((a, b) => b.col - a.col)) {
        let offset = 0
        for (let i = 0; i < node.children.length; i++) {
          const child = node.children[i]
          const len = textLength(child)
          if (offset + len === hint.col) {
            node.children.splice(i + 1, 0, hintNode(hint.text, names))
            break
          }
          // Hint lands inside a token: split the token's text in two
          if (offset + len > hint.col && child.type === 'element' && child.children.length === 1 && child.children[0].type === 'text') {
            const cut = hint.col - offset
            const value = child.children[0].value
            const tail = { ...child, children: [text(value.slice(cut))] }
            child.children = [text(value.slice(0, cut))]
            node.children.splice(i + 1, 0, hintNode(hint.text, names), tail)
            break
          }
          offset += len
        }
      }
    },
  }
}
