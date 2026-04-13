/**
 * A single animation preset defining hidden, visible, and optional exit states
 * for use with Framer Motion.
 */
export interface MotionPreset {
  /** Properties applied when the element is hidden / initial state */
  hidden: Record<string, string | number>
  /** Properties applied when the element is visible / animate state */
  visible: Record<string, string | number>
  /** Properties applied on exit (defaults to hidden if omitted) */
  exit?: Record<string, string | number>
  /** Framer Motion Transition configuration */
  transition?: Record<string, string | number>
}

/**
 * Full motion configuration supporting separate enter/exit presets
 * and stagger orchestration.
 */
export interface MotionConfig {
  enter?: MotionPreset
  exit?: MotionPreset
  stagger?: number
}

/**
 * Union type accepted by MotionFragment's animation prop.
 * Can be a simple preset or a full enter/exit config.
 */
export type AnimationProp = MotionPreset | MotionConfig
