// Components
export { MotionFragment } from './MotionFragment.js'
export { MotionDiagramRegion } from './MotionDiagramRegion.js'

// Presets
export {
  fadeIn,
  fadeOut,
  slideUp,
  slideDown,
  slideLeft,
  slideRight,
  scaleIn,
  scaleOut,
  blur,
  typewriter,
} from './presets.js'

// Region presets (CSS transitions for DiagramStepper/MermaidAdapter)
export { regionFadeIn, regionScaleIn, regionSlideUp } from './region-presets.js'

// Utils
export { createMotionPreset } from './create-motion-preset.js'

// Types
export type { MotionPreset, MotionConfig, AnimationProp } from './types.js'
export type { MotionFragmentProps } from './MotionFragment.js'
export type { MotionDiagramRegionProps } from './MotionDiagramRegion.js'
