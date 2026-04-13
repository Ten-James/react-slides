import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react'
import type { ReactNode } from 'react'
import { PresentationContext } from '../contexts.js'
import { createInitialState, presentationReducer } from '../state-machine.js'
import type {
  ControlAdapter,
  NavigationActions,
  PresentationContextValue,
  PresentationMode,
  PresentationProps,
  SlideRegistry,
} from '../types.js'

export function Presentation({
  children,
  plugins,
  controls,
  onSlideChange,
  onStepChange,
  startAt,
  slideStyle,
}: PresentationProps): ReactNode {
  const [state, dispatch] = useReducer(
    presentationReducer,
    startAt,
    createInitialState,
  )

  // Track previous values for event callbacks
  const prevRef = useRef({ slideIndex: state.slideIndex, stepIndex: state.stepIndex })

  // --- Slide registry ---
  // Use a ref to maintain insertion order, sync into reducer state
  const slideOrderRef = useRef<string[]>([])

  const registry: SlideRegistry = useMemo(() => ({
    register(id: string) {
      if (!slideOrderRef.current.includes(id)) {
        slideOrderRef.current = [...slideOrderRef.current, id]
        dispatch({ type: 'REGISTER_SLIDE', slideId: id })
      }
    },
    unregister(id: string) {
      slideOrderRef.current = slideOrderRef.current.filter((s) => s !== id)
      dispatch({ type: 'UNREGISTER_SLIDE', slideId: id })
    },
    indexOf(id: string) {
      return slideOrderRef.current.indexOf(id)
    },
    getSlideCount() {
      return slideOrderRef.current.length
    },
  }), [])

  // --- Navigation actions ---
  const next = useCallback(() => dispatch({ type: 'NEXT' }), [])
  const prev = useCallback(() => dispatch({ type: 'PREV' }), [])
  const goTo = useCallback(
    (slide: number, step?: number) => dispatch({ type: 'GOTO', slide, step }),
    [],
  )
  const setMode = useCallback(
    (mode: PresentationMode) => dispatch({ type: 'SET_MODE', mode }),
    [],
  )
  const updateSlideSteps = useCallback(
    (slideIndex: number, steps: number) =>
      dispatch({ type: 'UPDATE_SLIDE_STEPS', slideIndex, steps }),
    [],
  )

  // --- Expose global API for external tools (speaker view, PDF export) ---
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).__reactSlides = { next, prev, goTo, setMode, getState: () => state }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return () => { delete (window as any).__reactSlides }
  })

  // --- Fire change callbacks ---
  useEffect(() => {
    const p = prevRef.current
    if (p.slideIndex !== state.slideIndex) {
      onSlideChange?.({
        slideIndex: state.slideIndex,
        stepIndex: state.stepIndex,
        previousSlideIndex: p.slideIndex,
        previousStepIndex: p.stepIndex,
      })
    }
    if (p.stepIndex !== state.stepIndex || p.slideIndex !== state.slideIndex) {
      onStepChange?.({
        slideIndex: state.slideIndex,
        stepIndex: state.stepIndex,
        previousSlideIndex: p.slideIndex,
        previousStepIndex: p.stepIndex,
      })
    }
    prevRef.current = { slideIndex: state.slideIndex, stepIndex: state.stepIndex }
  }, [state.slideIndex, state.stepIndex, onSlideChange, onStepChange])

  // --- Mount plugins ---
  useEffect(() => {
    if (!plugins?.length) return

    const cleanups: Array<() => void> = []
    for (const plugin of plugins) {
      const cleanup = plugin.setup({
        getState: () => state,
        on: (_event, _handler) => {
          // Event subscription is a simplified no-op for now.
          // Full event bus implementation would go here.
        },
        registerControl: (adapter: ControlAdapter) => {
          const c = adapter.setup({ next, prev, goTo, setMode })
          if (c) cleanups.push(c)
        },
        registerRenderer: (_name, _renderer) => {
          // Renderer registration — extensibility hook
        },
      })
      if (cleanup) cleanups.push(cleanup)
    }

    return () => {
      for (const c of cleanups) c()
    }
    // Intentionally only run on mount — plugins are setup once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plugins])

  // --- Mount control adapters ---
  useEffect(() => {
    if (!controls?.length) return

    const actions: NavigationActions = { next, prev, goTo, setMode }
    const cleanups: Array<() => void> = []
    for (const adapter of controls) {
      const cleanup = adapter.setup(actions)
      if (cleanup) cleanups.push(cleanup)
    }

    return () => {
      for (const c of cleanups) c()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controls])

  // --- Context value ---
  const ctxValue: PresentationContextValue = useMemo(
    () => ({
      slideIndex: state.slideIndex,
      stepIndex: state.stepIndex,
      totalSlides: state.totalSlides,
      mode: state.mode,
      next,
      prev,
      goTo,
      setMode,
      registry,
      updateSlideSteps,
      slideStyle,
    }),
    [state.slideIndex, state.stepIndex, state.totalSlides, state.mode, next, prev, goTo, setMode, registry, updateSlideSteps, slideStyle],
  )

  return (
    <PresentationContext value={ctxValue}>
      <div
        data-presentation
        data-slide-index={state.slideIndex}
        data-step-index={state.stepIndex}
        data-total-slides={state.totalSlides}
        data-steps-for-slide={state.stepsForSlide.join(',')}
        style={{ display: 'contents' }}
      >
        {children}
      </div>
    </PresentationContext>
  )
}
