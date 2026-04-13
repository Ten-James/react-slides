/**
 * Find a Mermaid-rendered SVG element by its logical node/edge ID.
 *
 * Mermaid generates elements with varying ID patterns depending on diagram type
 * and version. This function tries multiple strategies:
 *   1. Direct `id` attribute match (e.g. id="A")
 *   2. Partial `id` attribute match (e.g. id="flowchart-A-123")
 *   3. `data-id` attribute match
 *   4. CSS class name containing the ID (e.g. class="node-A")
 */
export function findMermaidElement(
  container: Element,
  mermaidId: string,
): Element | null {
  // 1. Exact id match
  const byExactId = container.querySelector(`#${CSS.escape(mermaidId)}`)
  if (byExactId) return byExactId

  // 2. Partial id match — Mermaid often generates IDs like "flowchart-A-123"
  const allWithId = container.querySelectorAll('[id]')
  for (const el of allWithId) {
    const id = el.getAttribute('id') ?? ''
    if (id.includes(`-${mermaidId}-`) || id.endsWith(`-${mermaidId}`)) {
      return el
    }
  }

  // 3. data-id attribute match
  const byDataId = container.querySelector(`[data-id="${CSS.escape(mermaidId)}"]`)
  if (byDataId) return byDataId

  // 4. Class name containing the ID
  const byClass = container.querySelector(
    `.${CSS.escape(mermaidId)}, [class*="${mermaidId}"]`,
  )
  if (byClass) return byClass

  return null
}

/**
 * Wrap an SVG element inside a `<g>` group with `data-region` attributes.
 *
 * The wrapper group receives:
 *   - `data-region` — the region ID
 *   - `data-region-visible` — initial visibility (defaults to "false")
 *   - `data-region-highlighted` — initial highlight state (defaults to "false")
 *
 * The target element is moved inside the new group, preserving its position
 * in the SVG tree.
 */
export function wrapWithRegionGroup(element: Element, regionId: string): void {
  const svgNs = 'http://www.w3.org/2000/svg'
  const group = element.ownerDocument.createElementNS(svgNs, 'g')

  group.setAttribute('data-region', regionId)
  group.setAttribute('data-region-visible', 'false')
  group.setAttribute('data-region-highlighted', 'false')

  const parent = element.parentNode
  if (!parent) return

  parent.insertBefore(group, element)
  group.appendChild(element)
}
