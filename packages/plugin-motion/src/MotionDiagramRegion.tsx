import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import type { DiagramRegionProps, PresentationContextValue } from '@react-slides/core'
import { useDiagramRegion, usePresentation } from '@react-slides/core'
import { fadeIn } from './presets.js'
import type { MotionPreset } from './types.js'

export interface MotionDiagramRegionProps extends Omit<DiagramRegionProps, 'animation'> {
  /** Framer Motion preset for the region. Defaults to fadeIn. */
  animation?: MotionPreset
}

/**
 * Drop-in replacement for core's `<DiagramRegion>` with Framer Motion animations.
 *
 * Renders a `motion.g` (SVG group element) that animates based on
 * the region's visibility and highlighted state from `useDiagramRegion`.
 *
 * Animations are skipped in overview mode — all regions render in their
 * final state immediately.
 */
export function MotionDiagramRegion({
  id,
  children,
  animation = fadeIn,
}: MotionDiagramRegionProps): ReactNode {
  const { visible, highlighted } = useDiagramRegion(id)
  const { mode }: PresentationContextValue = usePresentation()

  const shouldAnimate = mode === 'present'

  // In overview mode, render without animation
  if (!shouldAnimate) {
    return (
      <g
        data-region={id}
        data-region-visible={visible}
        data-region-highlighted={highlighted}
      >
        {children}
      </g>
    )
  }

  return (
    <motion.g
      initial={animation.hidden}
      animate={visible ? animation.visible : animation.hidden}
      exit={animation.exit ?? animation.hidden}
      transition={animation.transition}
      data-region={id}
      data-region-visible={visible}
      data-region-highlighted={highlighted}
    >
      {children}
    </motion.g>
  )
}
