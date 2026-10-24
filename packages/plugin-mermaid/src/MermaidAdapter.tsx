import { useContext, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { DiagramStepperContext, type DiagramStepperContextValue } from '@react-slides/core'
import mermaid from 'mermaid'

import type { MermaidAdapterProps } from './types.js'
import { findMermaidElements, wrapWithRegionGroup } from './utils.js'

let idCounter = 0

// mermaid.initialize() sets global config, so renders run one at a time:
// each initialize() is followed by its own render().
let renderQueue: Promise<unknown> = Promise.resolve()

function renderChart(chart: string, config: Record<string, unknown> | null): Promise<string> {
  const task = renderQueue.then(async () => {
    // Generate a unique ID per render to avoid conflicts with multiple diagrams
    idCounter += 1
    mermaid.initialize({ startOnLoad: false, ...config })
    const { svg } = await mermaid.render(`mermaid-adapter-${idCounter}`, chart)
    return svg
  })
  renderQueue = task.catch(() => undefined)
  return task
}

function applyRegionState(
  container: Element,
  { visibleRegions, highlightedRegions, animation }: DiagramStepperContextValue,
): void {
  const regionGroups = container.querySelectorAll<SVGGElement>('[data-region]')
  for (const group of regionGroups) {
    const regionId = group.getAttribute('data-region')
    if (!regionId) continue

    const isVisible = visibleRegions.has(regionId)
    group.setAttribute('data-region-visible', String(isVisible))
    group.setAttribute('data-region-highlighted', String(highlightedRegions.has(regionId)))

    if (animation) {
      const styles = isVisible ? animation.visible : animation.hidden
      group.style.transition = animation.transition ?? 'all 0.3s ease'
      for (const [k, v] of Object.entries(styles)) {
        group.style.setProperty(k, String(v))
      }
    } else {
      group.style.visibility = isVisible ? 'visible' : 'hidden'
    }
  }
}

/**
 * Renders a Mermaid chart into SVG. Inside a `<DiagramStepper>`, elements
 * listed in `regionMap` become regions revealed step by step; without one
 * the whole chart is shown.
 */
export function MermaidAdapter({
  chart,
  regionMap,
  config,
  className,
}: MermaidAdapterProps): ReactNode {
  const containerRef = useRef<HTMLDivElement>(null)
  const stepper = useContext(DiagramStepperContext)

  // Latest step state, applied when an in-flight render finishes
  const stepperRef = useRef(stepper)

  // Inline `config` / `regionMap` objects are new on every parent render, so
  // the chart is keyed on their content. Regions only apply inside a stepper.
  const configKey = JSON.stringify(config ?? null)
  const regionMapKey = JSON.stringify(stepper ? (regionMap ?? {}) : {})

  // Render the SVG when the chart, config or region mapping changes
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let cancelled = false
    const chartConfig = JSON.parse(configKey) as Record<string, unknown> | null
    const regions = JSON.parse(regionMapKey) as Record<string, string>

    async function renderMermaid(target: HTMLDivElement): Promise<void> {
      try {
        const svg = await renderChart(chart, chartConfig)

        if (cancelled) return

        target.innerHTML = svg

        // Walk SVG and wrap matched elements with region groups
        for (const [mermaidId, regionId] of Object.entries(regions)) {
          const elements = findMermaidElements(target, mermaidId)
          if (elements.length > 0) {
            for (const element of elements) {
              wrapWithRegionGroup(element, regionId)
            }
          } else {
            console.warn(
              `[MermaidAdapter] Could not find Mermaid element for ID "${mermaidId}" (region "${regionId}")`,
            )
          }
        }

        if (stepperRef.current) applyRegionState(target, stepperRef.current)
      } catch (error: unknown) {
        if (cancelled) return

        console.error('[MermaidAdapter] Failed to render Mermaid chart:', error)

        target.innerHTML = ''
      }
    }

    void renderMermaid(container)

    return () => {
      cancelled = true
    }
  }, [chart, configKey, regionMapKey])

  // Step changes only update region attributes and styles
  useEffect(() => {
    stepperRef.current = stepper
    const container = containerRef.current
    if (container && stepper) applyRegionState(container, stepper)
  }, [stepper])

  return <div ref={containerRef} className={className} />
}
