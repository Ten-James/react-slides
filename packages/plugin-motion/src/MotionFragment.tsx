import { useEffect, useId } from 'react'
import type { ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { FragmentProps, SlideContextValue, PresentationContextValue } from '@react-slides/core'
import { useSlide, usePresentation } from '@react-slides/core'
import { isFragmentVisible } from '@react-slides/core'
import { fadeIn } from './presets.js'
import type { AnimationProp, MotionConfig, MotionPreset } from './types.js'

export interface MotionFragmentProps extends FragmentProps {
  /** Animation preset or enter/exit config. Defaults to fadeIn. */
  animation?: AnimationProp
}

/** Type guard: distinguish MotionConfig from MotionPreset. */
function isMotionConfig(anim: AnimationProp): anim is MotionConfig {
  // MotionPreset always has 'hidden' and 'visible'; MotionConfig has 'enter', 'exit', or 'stagger'.
  // Both MotionPreset and MotionConfig can have 'exit', but only MotionConfig has 'enter' or 'stagger'.
  // A MotionPreset will always have 'hidden', which MotionConfig never has.
  return !('hidden' in anim)
}

/** Resolve an AnimationProp into a single enter preset and optional exit preset. */
function resolvePresets(anim: AnimationProp): {
  enter: MotionPreset
  exit: MotionPreset
  stagger: number | undefined
} {
  if (isMotionConfig(anim)) {
    const enter = anim.enter ?? fadeIn
    const exit = anim.exit ?? enter
    return { enter, exit, stagger: anim.stagger }
  }
  return { enter: anim, exit: anim, stagger: undefined }
}

/**
 * Drop-in replacement for core's `<Fragment>` with Framer Motion animations.
 *
 * Registers with SlideContext the same way the core Fragment does, then renders
 * a `motion.div` that animates between hidden/visible states based on the
 * current step index.
 *
 * Animations are skipped in overview mode — all fragments render in their
 * visible (final) state immediately.
 */
export function MotionFragment({
  children,
  step: explicitStep,
  exit,
  animation = fadeIn,
  className,
  style,
}: MotionFragmentProps): ReactNode {
  const fragmentId = useId()
  const slide: SlideContextValue = useSlide()
  const { mode }: PresentationContextValue = usePresentation()

  // Register with slide context on mount (same as core Fragment)
  const assignedStep = slide.registerFragment(
    fragmentId,
    typeof explicitStep === 'number' ? explicitStep : undefined,
  )

  useEffect(() => {
    return () => slide.unregisterFragment(fragmentId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fragmentId])

  // Use the explicit step array if provided, otherwise the assigned step
  const step = Array.isArray(explicitStep) ? explicitStep : assignedStep

  const visible = isFragmentVisible(step, exit, slide.stepIndex)

  const shouldAnimate = mode === 'present'
  const { enter, exit: exitPreset, stagger } = resolvePresets(animation)

  // In overview mode, skip animations entirely — render final state
  if (!shouldAnimate) {
    return (
      <div
        data-fragment-visible={visible}
        data-fragment-step={Array.isArray(step) ? step.join(',') : step}
        className={className}
        style={style}
      >
        {children}
      </div>
    )
  }

  // Build stagger transition if needed
  const transition: Record<string, unknown> = {
    ...enter.transition,
    ...(stagger != null ? { staggerChildren: stagger } : {}),
  }

  return (
    <AnimatePresence>
      <motion.div
        key={fragmentId}
        initial={enter.hidden}
        animate={visible ? enter.visible : enter.hidden}
        exit={exitPreset.exit ?? exitPreset.hidden}
        transition={transition}
        data-fragment-visible={visible}
        data-fragment-step={Array.isArray(step) ? step.join(',') : step}
        className={className}
        style={style}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
