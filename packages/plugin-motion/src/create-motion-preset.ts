import type { MotionPreset } from './types.js'

/**
 * Factory function for creating custom MotionPreset objects.
 * Provides type-checking while acting as an identity function.
 *
 * @example
 * ```ts
 * const bounceIn = createMotionPreset({
 *   hidden: { opacity: 0, scale: 0.3 },
 *   visible: { opacity: 1, scale: 1 },
 *   transition: { type: 'spring', stiffness: 500, damping: 15, bounce: 0.5 },
 * })
 * ```
 */
export function createMotionPreset(config: MotionPreset): MotionPreset {
  return config
}
