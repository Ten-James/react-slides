import type { RegionAnimation } from '@react-slides/core'

/** CSS fade for `DiagramStepper` regions, 0.4s. */
export const regionFadeIn: RegionAnimation = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  transition: 'opacity 0.4s ease',
}

/** CSS fade and grow from 80% for `DiagramStepper` regions, 0.3s. */
export const regionScaleIn: RegionAnimation = {
  hidden: { opacity: 0, transform: 'scale(0.8)' },
  visible: { opacity: 1, transform: 'scale(1)' },
  transition: 'opacity 0.3s ease, transform 0.3s ease',
}

/** CSS fade and rise 20px for `DiagramStepper` regions, 0.3s. */
export const regionSlideUp: RegionAnimation = {
  hidden: { opacity: 0, transform: 'translateY(20px)' },
  visible: { opacity: 1, transform: 'translateY(0)' },
  transition: 'opacity 0.3s ease, transform 0.3s ease',
}
