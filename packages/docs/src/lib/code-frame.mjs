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
