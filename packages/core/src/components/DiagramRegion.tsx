import type { ReactNode } from 'react'
import { useDiagramRegion } from '../hooks.js'
import type { DiagramRegionProps } from '../types.js'

/**
 * Individual diagram region. Reads visibility from DiagramStepperContext.
 * Renders <g> (SVG) by default or <div> (HTML) based on `as` prop.
 */
export function DiagramRegion({
  id,
  children,
  as: Component = 'g',
}: DiagramRegionProps): ReactNode {
  const { visible, highlighted } = useDiagramRegion(id)

  return (
    <Component
      data-region={id}
      data-region-visible={visible}
      data-region-highlighted={highlighted}
      style={{ visibility: visible ? 'visible' : 'hidden' }}
    >
      {children}
    </Component>
  )
}
