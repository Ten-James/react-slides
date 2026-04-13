/**
 * Find all Mermaid-rendered SVG elements matching a logical node or edge ID.
 *
 * Nodes: matched by id, partial id (flowchart-A-123), data-id, or class.
 * Edges: "A-B" maps to Mermaid's L_A_B_* pattern (path + label elements).
 */
export function findMermaidElements(
  container: Element,
  mermaidId: string,
): Element[] {
  // Try node lookup first
  const node = findNode(container, mermaidId)
  if (node) return [node]

  // Edge lookup — "A-B" → find path + label elements
  if (mermaidId.includes('-')) {
    const parts = mermaidId.split('-')
    if (parts.length === 2) {
      const edgePattern = `L_${parts[0]}_${parts[1]}_`
      const matched: Element[] = []

      for (const el of container.querySelectorAll('[id], [data-id]')) {
        const id = el.getAttribute('id') ?? ''
        const dataId = el.getAttribute('data-id') ?? ''
        if (id.includes(edgePattern) || dataId.startsWith(edgePattern)) {
          matched.push(el)
        }
      }

      // Edge labels are separate groups — match by child data-id
      for (const el of container.querySelectorAll('.edgeLabel')) {
        const child = el.querySelector(`[data-id^="${edgePattern}"]`)
        if (child && !matched.includes(el)) matched.push(el)
      }

      return matched
    }
  }

  return []
}

function findNode(container: Element, mermaidId: string): Element | null {
  // Exact id
  const byId = container.querySelector(`#${CSS.escape(mermaidId)}`)
  if (byId) return byId

  // Partial id — "flowchart-A-123"
  for (const el of container.querySelectorAll('[id]')) {
    const id = el.getAttribute('id') ?? ''
    if (id.includes(`-${mermaidId}-`) || id.endsWith(`-${mermaidId}`)) {
      return el
    }
  }

  // data-id
  const byDataId = container.querySelector(`[data-id="${CSS.escape(mermaidId)}"]`)
  if (byDataId) return byDataId

  // Class
  const byClass = container.querySelector(`[class*="${mermaidId}"]`)
  if (byClass) return byClass

  return null
}

/**
 * Wrap an SVG element inside a `<g>` group with region attributes.
 * Starts hidden.
 */
export function wrapWithRegionGroup(element: Element, regionId: string, hiddenStyles?: Record<string, string | number>): void {
  const svgNs = 'http://www.w3.org/2000/svg'
  const group = element.ownerDocument.createElementNS(svgNs, 'g')

  group.setAttribute('data-region', regionId)
  group.setAttribute('data-region-visible', 'false')
  group.setAttribute('data-region-highlighted', 'false')
  if (hiddenStyles) {
    for (const [k, v] of Object.entries(hiddenStyles)) {
      group.style.setProperty(k === 'opacity' ? 'opacity' : k, String(v))
    }
  } else {
    group.style.visibility = 'hidden'
  }

  const parent = element.parentNode
  if (!parent) return

  parent.insertBefore(group, element)
  group.appendChild(element)
}
