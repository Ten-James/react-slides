import type { PresentationMode, PresentationState } from './types.js'

// ---------- Action types ----------

export type PresentationAction =
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'GOTO'; slide: number; step?: number }
  | { type: 'SET_MODE'; mode: PresentationMode }
  | { type: 'REGISTER_SLIDE'; slideId: string }
  | { type: 'UNREGISTER_SLIDE'; slideId: string }
  | { type: 'UPDATE_SLIDE_STEPS'; slideIndex: number; steps: number }

// ---------- Pure navigation helpers ----------

function next(state: PresentationState): PresentationState {
  const maxStep = state.stepsForSlide[state.slideIndex] ?? 0
  if (state.stepIndex < maxStep) {
    return { ...state, stepIndex: state.stepIndex + 1 }
  }
  if (state.slideIndex < state.totalSlides - 1) {
    return { ...state, slideIndex: state.slideIndex + 1, stepIndex: 0 }
  }
  return state
}

function prev(state: PresentationState): PresentationState {
  if (state.stepIndex > 0) {
    return { ...state, stepIndex: state.stepIndex - 1 }
  }
  if (state.slideIndex > 0) {
    const prevSlide = state.slideIndex - 1
    const prevSteps = state.stepsForSlide[prevSlide] ?? 0
    return { ...state, slideIndex: prevSlide, stepIndex: prevSteps }
  }
  return state
}

function goTo(state: PresentationState, slide: number, step?: number): PresentationState {
  const clampedSlide = Math.max(0, Math.min(slide, state.totalSlides - 1))
  return { ...state, slideIndex: clampedSlide, stepIndex: step ?? 0 }
}

// ---------- Reducer ----------

export function presentationReducer(
  state: PresentationState,
  action: PresentationAction,
): PresentationState {
  switch (action.type) {
    case 'NEXT':
      return next(state)
    case 'PREV':
      return prev(state)
    case 'GOTO':
      return goTo(state, action.slide, action.step)
    case 'SET_MODE':
      return { ...state, mode: action.mode }
    case 'REGISTER_SLIDE':
      return {
        ...state,
        totalSlides: state.totalSlides + 1,
        stepsForSlide: [...state.stepsForSlide, 0],
      }
    case 'UNREGISTER_SLIDE':
      return {
        ...state,
        totalSlides: Math.max(0, state.totalSlides - 1),
      }
    case 'UPDATE_SLIDE_STEPS': {
      if (state.stepsForSlide[action.slideIndex] === action.steps) return state
      const stepsForSlide = [...state.stepsForSlide]
      stepsForSlide[action.slideIndex] = action.steps
      return { ...state, stepsForSlide }
    }
    default:
      return state
  }
}

export function createInitialState(
  startAt?: { slide: number; step?: number },
): PresentationState {
  return {
    slideIndex: startAt?.slide ?? 0,
    stepIndex: startAt?.step ?? 0,
    totalSlides: 0,
    stepsForSlide: [],
    mode: 'present',
  }
}
