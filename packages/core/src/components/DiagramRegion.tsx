import type { CSSProperties, ReactNode } from 'react'
import { useDiagramRegion } from '../hooks.js'
import type { DiagramRegionProps, RegionAnimation } from '../types.js'
import { useContext } from 'react'
import { DiagramStepperContext } from '../contexts.js'

function resolveStyle(
  visible: boolean,
  animation: RegionAnimation | undefined,
): CSSProperties {
  if (!animation) {
    return { visibility: visible ? 'visible' : 'hidden' }
  }
  const base = visible ? animation.visible : animation.hidden
  return {
    ...base,
    transition: animation.transition ?? 'all 0.3s ease',
  } as CSSProperties
}

export function DiagramRegion({
  id,
  children,
  as: Component = 'g',
  animation: animationProp,
}: DiagramRegionProps): ReactNode {
  const { visible, highlighted } = useDiagramRegion(id)
  const ctx = useContext(DiagramStepperContext)
  const animation = animationProp ?? ctx?.animation

  return (
    <Component
      data-region={id}
      data-region-visible={visible}
      data-region-highlighted={highlighted}
      style={resolveStyle(visible, animation)}
    >
      {children}
    </Component>
  )
}
