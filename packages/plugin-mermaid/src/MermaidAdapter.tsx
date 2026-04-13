import { useContext, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { DiagramStepperContext, type DiagramStepperContextValue } from '@react-slides/core'
import mermaid from 'mermaid'

import type { MermaidAdapterProps } from './types.js'
import { findMermaidElements, wrapWithRegionGroup } from './utils.js'

let idCounter = 0

function useDiagramStepperContext(): DiagramStepperContextValue {
  const ctx = useContext(DiagramStepperContext)
  if (ctx === null) {
    throw new Error('MermaidAdapter must be used inside <DiagramStepper>')
  }
  return ctx
}

/**
 * Renders a Mermaid chart into SVG and bridges its elements with the
 * DiagramStepper region system for progressive reveal.
 */
export function MermaidAdapter({
  chart,
  regionMap,
  config,
  className,
}: MermaidAdapterProps): ReactNode {
  const containerRef = useRef<HTMLDivElement>(null)
  const { visibleRegions, highlightedRegions, animation } = useDiagramStepperContext()

  // Render Mermaid SVG on mount and when chart/config changes
  useEffect(() => {
    const container = containerRef.current!
    if (!container) return

    let cancelled = false

    async function renderMermaid(): Promise<void> {
      // Generate a unique ID per render to avoid conflicts with multiple diagrams
      idCounter += 1
      const renderId = `mermaid-adapter-${idCounter}`

      if (config) {
        mermaid.initialize({ startOnLoad: false, ...config })
      } else {
        mermaid.initialize({ startOnLoad: false })
      }

      try {
        const { svg } = await mermaid.render(renderId, chart)

        if (cancelled) return

        container.innerHTML = svg

        // Walk SVG and wrap matched elements with region groups
        for (const [mermaidId, regionId] of Object.entries(regionMap)) {
          const elements = findMermaidElements(container, mermaidId)
          if (elements.length > 0) {
            for (const element of elements) {
              wrapWithRegionGroup(element, regionId, animation?.hidden)
            }
          } else {
            console.warn(
              `[MermaidAdapter] Could not find Mermaid element for ID "${mermaidId}" (region "${regionId}")`,
            )
          }
        }
      } catch (error: unknown) {
        if (cancelled) return

        console.error('[MermaidAdapter] Failed to render Mermaid chart:', error)

        container.innerHTML = ''
      }
    }

    void renderMermaid()

    return () => {
      cancelled = true
    }
  }, [chart, config, regionMap, animation])

  // Update region visibility/highlight attributes when step context changes
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const regionGroups = container.querySelectorAll<Element>('[data-region]')
    for (const group of regionGroups) {
      const regionId = group.getAttribute('data-region')
      if (!regionId) continue

      const isVisible = visibleRegions.has(regionId)
      group.setAttribute('data-region-visible', String(isVisible))
      group.setAttribute(
        'data-region-highlighted',
        String(highlightedRegions.has(regionId)),
      )

      const el = group as SVGGElement
      if (animation) {
        const styles = isVisible ? animation.visible : animation.hidden
        el.style.transition = animation.transition ?? 'all 0.3s ease'
        for (const [k, v] of Object.entries(styles)) {
          el.style.setProperty(k === 'opacity' ? 'opacity' : k, String(v))
        }
      } else {
        el.style.visibility = isVisible ? 'visible' : 'hidden'
      }
    }
  }, [visibleRegions, highlightedRegions])

  return <div ref={containerRef} className={className} />
}
