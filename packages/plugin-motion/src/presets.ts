import type { MotionPreset } from './types.js'

export const fadeIn: MotionPreset = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  transition: { duration: 0.4 },
}

export const fadeOut: MotionPreset = {
  hidden: { opacity: 1 },
  visible: { opacity: 0 },
  transition: { duration: 0.4 },
}

export const slideUp: MotionPreset = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
  transition: { type: 'spring', stiffness: 300, damping: 30 },
}

export const slideDown: MotionPreset = {
  hidden: { opacity: 0, y: -30 },
  visible: { opacity: 1, y: 0 },
  transition: { type: 'spring', stiffness: 300, damping: 30 },
}

export const slideLeft: MotionPreset = {
  hidden: { opacity: 0, x: 50 },
  visible: { opacity: 1, x: 0 },
  transition: { type: 'spring', stiffness: 300, damping: 30 },
}

export const slideRight: MotionPreset = {
  hidden: { opacity: 0, x: -50 },
  visible: { opacity: 1, x: 0 },
  transition: { type: 'spring', stiffness: 300, damping: 30 },
}

export const scaleIn: MotionPreset = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 },
  transition: { type: 'spring', stiffness: 400, damping: 25 },
}

export const scaleOut: MotionPreset = {
  hidden: { opacity: 1, scale: 1 },
  visible: { opacity: 0, scale: 0.8 },
  transition: { type: 'spring', stiffness: 400, damping: 25 },
}

export const blur: MotionPreset = {
  hidden: { opacity: 0, filter: 'blur(10px)' },
  visible: { opacity: 1, filter: 'blur(0px)' },
  transition: { duration: 0.5 },
}

/** Placeholder preset — aliased to fadeIn. */
export const typewriter: MotionPreset = fadeIn
