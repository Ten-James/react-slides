import { useContext, useId, useLayoutEffect } from 'react'
import { DiagramStepperContext, PresentationContext, SlideContext } from './contexts.js'
import type { PresentationContextValue, SlideContextValue } from './types.js'
import { isFragmentVisible } from './utils.js'

/**
 * Access the presentation context. Must be used inside `<Presentation>`.
 */
export function usePresentation(): PresentationContextValue {
  const ctx = useContext(PresentationContext)
  if (ctx === null) {
    throw new Error('usePresentation must be used inside <Presentation>')
  }
  return ctx
}

/**
 * Access the slide context. Must be used inside `<Slide>`.
 */
export function useSlide(): SlideContextValue {
  const ctx = useContext(SlideContext)
  if (ctx === null) {
    throw new Error('useSlide must be used inside <Slide>')
  }
  return ctx
}

/**
 * Convenience hook merging both presentation and slide contexts.
 */
export function usePresentationSlide(): PresentationContextValue & SlideContextValue {
  const presentation = usePresentation()
  const slide = useSlide()
  return { ...presentation, ...slide }
}

/**
 * @internal Reserve `count` steps on the enclosing slide, so a `<Slide>`
 * without an explicit `steps` prop advances through a stepper component.
 */
export function useSlideSteps(count: number): void {
  const id = useId()
  const { registerSteps, unregisterSteps } = useSlide()

  useLayoutEffect(() => {
    registerSteps(id, count)
    return () => unregisterSteps(id)
  }, [id, count, registerSteps, unregisterSteps])
}

/**
 * Compute fragment visibility for a given step configuration.
 */
export function useFragment(
  step: number | number[],
  exit?: number,
): { visible: boolean; entered: boolean; exited: boolean; step: number | number[] } {
  const { stepIndex } = useSlide()

  const visible = isFragmentVisible(step, exit, stepIndex)

  // Entered: visible now, but would not have been visible at the previous step
  const wasVisible = stepIndex > 0 && isFragmentVisible(step, exit, stepIndex - 1)
  const entered = visible && !wasVisible

  // Exited: not visible now, but was visible at the previous step
  const exited = !visible && wasVisible

  return { visible, entered, exited, step }
}

/**
 * Read diagram region visibility from the DiagramStepper context.
 */
export function useDiagramRegion(id: string): { visible: boolean; highlighted: boolean } {
  const ctx = useContext(DiagramStepperContext)
  if (ctx === null) {
    throw new Error('useDiagramRegion must be used inside <DiagramStepper>')
  }
  return {
    visible: ctx.visibleRegions.has(id),
    highlighted: ctx.highlightedRegions.has(id),
  }
}
