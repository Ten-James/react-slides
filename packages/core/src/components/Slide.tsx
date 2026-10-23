import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { SlideContext } from '../contexts.js'
import { usePresentation } from '../hooks.js'
import type { SlideContextValue, SlideProps } from '../types.js'

export function Slide({
  children,
  id: explicitId,
  steps: explicitSteps,
  layout: Layout,
  notes,
  meta,
}: SlideProps): ReactNode {
  const generatedId = useId()
  const slideId = explicitId ?? generatedId

  const presentation = usePresentation()

  // --- Self-registration ---
  useEffect(() => {
    presentation.registry.register(slideId)
    return () => presentation.registry.unregister(slideId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideId])

  const slideIndex = presentation.registry.indexOf(slideId)
  const isActive = presentation.slideIndex === slideIndex
  const stepIndex = isActive ? presentation.stepIndex : 0

  // --- Fragment auto-registration ---
  // nextAutoStep: increments each time a fragment without explicit step registers
  const nextAutoStepRef = useRef(1)
  const fragmentMapRef = useRef(new Map<string, number>())

  const registerFragment = useCallback((fragmentId: string, explicitStep?: number): number => {
    const existing = fragmentMapRef.current.get(fragmentId)
    if (existing !== undefined) return existing

    // Reset auto-step counter when map was cleared (fragments remounting after slide reactivation)
    if (fragmentMapRef.current.size === 0) {
      nextAutoStepRef.current = 1
    }

    const step = explicitStep ?? nextAutoStepRef.current++
    fragmentMapRef.current.set(fragmentId, step)
    return step
  }, [])

  const unregisterFragment = useCallback((fragmentId: string): void => {
    fragmentMapRef.current.delete(fragmentId)
  }, [])

  // --- Stepper registration ---
  // CodeStepper / CodeDiff / DiagramStepper each reserve `count` steps. They
  // register from a layout effect, so a changed `steps` prop or an unmounted
  // stepper updates the total even when the slide itself doesn't re-render.
  const stepperMapRef = useRef(new Map<string, number>())

  // Calculate total steps after children (Fragments) register during their render.
  // useLayoutEffect runs after all children render but before paint,
  // so fragmentMapRef has all registrations by this point.
  const [computedSteps, setComputedSteps] = useState(0)
  // Mirrors computedSteps so unchanged totals don't schedule a re-render
  const computedStepsRef = useRef(0)

  const syncComputedSteps = useCallback(() => {
    let max = 0
    for (const step of fragmentMapRef.current.values()) {
      if (step > max) max = step
    }
    for (const count of stepperMapRef.current.values()) {
      if (count > max) max = count
    }
    if (max !== computedStepsRef.current) {
      computedStepsRef.current = max
      setComputedSteps(max)
    }
  }, [])

  const registerSteps = useCallback((stepperId: string, count: number): void => {
    stepperMapRef.current.set(stepperId, count)
    syncComputedSteps()
  }, [syncComputedSteps])

  const unregisterSteps = useCallback((stepperId: string): void => {
    stepperMapRef.current.delete(stepperId)
    syncComputedSteps()
  }, [syncComputedSteps])

  useLayoutEffect(() => {
    if (explicitSteps !== undefined) return
    syncComputedSteps()
  })

  const totalSteps = explicitSteps ?? computedSteps

  // Sync step count to presentation state machine — only when active.
  // When inactive (returning null), don't reset steps to 0 so prev() navigation
  // can still jump to correct last step of previous slides.
  const { updateSlideSteps } = presentation
  useEffect(() => {
    if (slideIndex >= 0 && isActive) {
      updateSlideSteps(slideIndex, totalSteps)
    }
  }, [slideIndex, totalSteps, isActive, updateSlideSteps])

  // --- Context value ---
  const ctxValue: SlideContextValue = useMemo(
    () => ({
      slideId,
      slideIndex,
      stepIndex,
      totalSteps,
      isActive,
      registerFragment,
      unregisterFragment,
      registerSteps,
      unregisterSteps,
      notes,
      meta,
    }),
    [slideId, slideIndex, stepIndex, totalSteps, isActive, registerFragment, unregisterFragment, registerSteps, unregisterSteps, notes, meta],
  )

  // --- Render ---
  if (!isActive && presentation.mode === 'present') {
    return null
  }

  const inner = Layout ? (
    <Layout slideIndex={slideIndex} totalSlides={presentation.totalSlides}>
      {children}
    </Layout>
  ) : (
    children
  )

  return (
    <SlideContext value={ctxValue}>
      <div data-slide={slideId} data-slide-active={isActive} style={presentation.slideStyle}>
        {inner}
        {notes && (
          <div data-slide-notes style={{ display: 'none' }}>{notes}</div>
        )}
      </div>
    </SlideContext>
  )
}
