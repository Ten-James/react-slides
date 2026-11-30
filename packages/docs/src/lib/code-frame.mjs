// Shiki transformer: wraps every highlighted block in a <figure> with a
// language label and a copy button. The click handler lives in Base.astro.

const LABELS = {
  bash: 'Terminal',
  sh: 'Terminal',
  shell: 'Terminal',
  tsx: 'TSX',
  jsx: 'JSX',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  js: 'JavaScript',
  javascript: 'JavaScript',
  json: 'JSON',
  css: 'CSS',
  html: 'HTML',
  yaml: 'YAML',
  yml: 'YAML',
  mdx: 'MDX',
  md: 'Markdown',
}

const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children })
const text = (value) => ({ type: 'text', value })

export function codeFrame() {
  return {
    name: 'rs-code-frame',
    root(root) {
      const pre = root.children.find((n) => n.type === 'element' && n.tagName === 'pre')
      if (!pre) return
      const lang = String(this.options.lang ?? 'text')
      const label = LABELS[lang] ?? lang.toUpperCase()
      root.children = [
        el('figure', { className: ['code-frame'], 'data-lang': lang }, [
          el('figcaption', { className: ['code-frame-head'] }, [
            el('span', { className: ['code-frame-lang'] }, [text(label)]),
            el(
              'button',
              { type: 'button', className: ['code-copy'], 'data-copy': '', 'aria-label': 'Copy code' },
              [text('Copy')],
            ),
          ]),
          pre,
        ]),
      ]
    },
  }
}

const CODE_LANGS = new Set(['ts', 'tsx', 'js', 'jsx', 'typescript', 'javascript'])

/**
 * Shiki transformer: wraps identifiers that name a public API (e.g. `Fragment`,
 * `usePresentation`) so the docs can show a type popover on hover.
 * @param {() => Set<string>} getNames
 */
export function apiRefs(getNames) {
  return {
    name: 'rs-api-refs',
    span(node) {
      if (!CODE_LANGS.has(String(this.options.lang))) return
      const child = node.children[0]
      if (node.children.length !== 1 || child?.type !== 'text') return
      const m = /^(\s*)([A-Za-z_$][\w$]*)(\s*)$/.exec(child.value)
      if (!m || !getNames().has(m[2])) return
      const ref = el('span', { className: ['api-ref'], dataApi: m[2] }, [text(m[2])])
      if (!m[1] && !m[3]) {
        node.children = [ref]
      } else {
        node.children = [...(m[1] ? [text(m[1])] : []), ref, ...(m[3] ? [text(m[3])] : [])]
      }
    },
  }
}
