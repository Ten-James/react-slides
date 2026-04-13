import { describe, it, expect } from 'vitest'
import { presentationReducer, createInitialState } from '../state-machine.js'
import type { PresentationState } from '../types.js'

function makeState(overrides: Partial<PresentationState> = {}): PresentationState {
  return {
    slideIndex: 0,
    stepIndex: 0,
    totalSlides: 3,
    stepsForSlide: [2, 3, 1],
    mode: 'present',
    ...overrides,
  }
}

describe('createInitialState', () => {
  it('defaults to slide 0 step 0', () => {
    const state = createInitialState()
    expect(state.slideIndex).toBe(0)
    expect(state.stepIndex).toBe(0)
    expect(state.totalSlides).toBe(0)
    expect(state.mode).toBe('present')
  })

  it('respects startAt', () => {
    const state = createInitialState({ slide: 2, step: 1 })
    expect(state.slideIndex).toBe(2)
    expect(state.stepIndex).toBe(1)
  })
})

describe('presentationReducer', () => {
  describe('NEXT', () => {
    it('increments step within slide', () => {
      const state = makeState({ slideIndex: 0, stepIndex: 0 })
      const next = presentationReducer(state, { type: 'NEXT' })
      expect(next.stepIndex).toBe(1)
      expect(next.slideIndex).toBe(0)
    })

    it('moves to next slide when steps exhausted', () => {
      const state = makeState({ slideIndex: 0, stepIndex: 2 }) // stepsForSlide[0] = 2
      const next = presentationReducer(state, { type: 'NEXT' })
      expect(next.slideIndex).toBe(1)
      expect(next.stepIndex).toBe(0)
    })

    it('stays at last slide last step', () => {
      const state = makeState({ slideIndex: 2, stepIndex: 1 }) // last slide, stepsForSlide[2] = 1
      const next = presentationReducer(state, { type: 'NEXT' })
      expect(next.slideIndex).toBe(2)
      expect(next.stepIndex).toBe(1)
    })

    it('skips slides with 0 steps', () => {
      const state = makeState({
        slideIndex: 0,
        stepIndex: 0,
        stepsForSlide: [0, 0, 2],
        totalSlides: 3,
      })
      // stepIndex 0 < maxStep 0 is false, so moves to next slide
      const next = presentationReducer(state, { type: 'NEXT' })
      expect(next.slideIndex).toBe(1)
      expect(next.stepIndex).toBe(0)
    })
  })

  describe('PREV', () => {
    it('decrements step within slide', () => {
      const state = makeState({ slideIndex: 1, stepIndex: 2 })
      const prev = presentationReducer(state, { type: 'PREV' })
      expect(prev.stepIndex).toBe(1)
      expect(prev.slideIndex).toBe(1)
    })

    it('moves to previous slide last step', () => {
      const state = makeState({ slideIndex: 1, stepIndex: 0 })
      const prev = presentationReducer(state, { type: 'PREV' })
      expect(prev.slideIndex).toBe(0)
      expect(prev.stepIndex).toBe(2) // stepsForSlide[0] = 2
    })

    it('stays at first slide step 0', () => {
      const state = makeState({ slideIndex: 0, stepIndex: 0 })
      const prev = presentationReducer(state, { type: 'PREV' })
      expect(prev.slideIndex).toBe(0)
      expect(prev.stepIndex).toBe(0)
    })
  })

  describe('GOTO', () => {
    it('jumps to slide and step', () => {
      const state = makeState()
      const result = presentationReducer(state, { type: 'GOTO', slide: 2, step: 1 })
      expect(result.slideIndex).toBe(2)
      expect(result.stepIndex).toBe(1)
    })

    it('defaults step to 0', () => {
      const state = makeState()
      const result = presentationReducer(state, { type: 'GOTO', slide: 1 })
      expect(result.stepIndex).toBe(0)
    })

    it('clamps to valid range', () => {
      const state = makeState()
      const result = presentationReducer(state, { type: 'GOTO', slide: 99 })
      expect(result.slideIndex).toBe(2) // totalSlides - 1
    })
  })

  describe('SET_MODE', () => {
    it('changes mode', () => {
      const state = makeState()
      const result = presentationReducer(state, { type: 'SET_MODE', mode: 'overview' })
      expect(result.mode).toBe('overview')
    })
  })

  describe('UPDATE_SLIDE_STEPS', () => {
    it('updates step count for slide', () => {
      const state = makeState()
      const result = presentationReducer(state, {
        type: 'UPDATE_SLIDE_STEPS',
        slideIndex: 1,
        steps: 5,
      })
      expect(result.stepsForSlide[1]).toBe(5)
    })
  })

  describe('REGISTER_SLIDE / UNREGISTER_SLIDE', () => {
    it('increments totalSlides on register', () => {
      const state = makeState({ totalSlides: 0, stepsForSlide: [] })
      const result = presentationReducer(state, {
        type: 'REGISTER_SLIDE',
        slideId: 'a',
      })
      expect(result.totalSlides).toBe(1)
      expect(result.stepsForSlide).toEqual([0])
    })

    it('decrements totalSlides on unregister', () => {
      const state = makeState({ totalSlides: 2 })
      const result = presentationReducer(state, {
        type: 'UNREGISTER_SLIDE',
        slideId: 'a',
      })
      expect(result.totalSlides).toBe(1)
    })
  })
})
