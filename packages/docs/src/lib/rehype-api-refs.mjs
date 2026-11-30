// Rehype plugin: inline `code` in prose that names a public API (`Fragment`,
// `<Slide>`, `usePresentation()`) becomes a focusable popover trigger.

const API_TEXT = /^<?\/?([A-Za-z_$][\w$]*)(?:\s*\/?>)?(?:\(\))?$/

/** @param {() => Set<string>} getNames */
export function rehypeApiRefs(getNames) {
  return () => (tree) => {
    const names = getNames()
    const visit = (node, parent, inLink) => {
      if (node.type === 'element') {
        if (node.tagName === 'pre') return
        if (node.tagName === 'code' && parent?.tagName !== 'pre') {
          const only = node.children.length === 1 ? node.children[0] : undefined
          const m = only?.type === 'text' ? API_TEXT.exec(only.value.trim()) : null
          if (m && names.has(m[1])) {
            const cls = node.properties.className
            node.properties.className = [...(Array.isArray(cls) ? cls : cls ? [cls] : []), 'api-ref']
            node.properties.dataApi = m[1]
            if (!inLink) node.properties.tabIndex = 0
          }
          return
        }
      }
      for (const child of node.children ?? []) visit(child, node, inLink || node.tagName === 'a')
    }
    visit(tree, undefined, false)
  }
}
