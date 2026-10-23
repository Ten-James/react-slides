import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { DiagramStepperContext } from '../contexts.js'
import { useSlide, useSlideSteps } from '../hooks.js'
import type { DiagramStepperContextValue, DiagramStepperProps } from '../types.js'

/**
 * Orchestrates diagram region visibility across steps.
 * Wraps children with DiagramStepperContext.
 * Reserves one slide step per diagram step.
 */
export function DiagramStepper({
  children,
  steps,
  animation,
}: DiagramStepperProps): ReactNode {
  const { stepIndex } = useSlide()
  useSlideSteps(steps.length)

  const ctxValue: DiagramStepperContextValue = useMemo(() => {
    // Accumulate visibility: start with empty, apply steps up to current
    const visible = new Set<string>()
    const highlighted = new Set<string>()

    const effectiveIndex = Math.min(stepIndex, steps.length)
    for (let i = 0; i < effectiveIndex; i++) {
      const step = steps[i]
      if (!step) continue

      if (step.show) {
        for (const id of step.show) visible.add(id)
      }
      if (step.hide) {
        for (const id of step.hide) visible.delete(id)
      }
    }

    // Highlights are only from the current step (not accumulated)
    const currentStep = steps[effectiveIndex - 1]
    if (currentStep?.highlight) {
      for (const id of currentStep.highlight) highlighted.add(id)
    }

    return {
      visibleRegions: visible,
      highlightedRegions: highlighted,
      className: currentStep?.className,
      animation,
    }
  }, [stepIndex, steps, animation])

  return (
    <DiagramStepperContext value={ctxValue}>
      {children}
    </DiagramStepperContext>
  )
}
