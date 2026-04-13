import type { RegionAnimation } from '@react-slides/core'

export const regionFadeIn: RegionAnimation = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  transition: 'opacity 0.4s ease',
}

export const regionScaleIn: RegionAnimation = {
  hidden: { opacity: 0, transform: 'scale(0.8)' },
  visible: { opacity: 1, transform: 'scale(1)' },
  transition: 'opacity 0.3s ease, transform 0.3s ease',
}

export const regionSlideUp: RegionAnimation = {
  hidden: { opacity: 0, transform: 'translateY(20px)' },
  visible: { opacity: 1, transform: 'translateY(0)' },
  transition: 'opacity 0.3s ease, transform 0.3s ease',
}
