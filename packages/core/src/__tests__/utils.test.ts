import { describe, it, expect } from 'vitest'
import { isFragmentVisible } from '../utils.js'

describe('isFragmentVisible', () => {
  describe('scalar step (no exit)', () => {
    it('hidden when currentStep < step', () => {
      expect(isFragmentVisible(2, undefined, 0)).toBe(false)
      expect(isFragmentVisible(2, undefined, 1)).toBe(false)
    })

    it('visible when currentStep >= step', () => {
      expect(isFragmentVisible(2, undefined, 2)).toBe(true)
      expect(isFragmentVisible(2, undefined, 3)).toBe(true)
      expect(isFragmentVisible(2, undefined, 100)).toBe(true)
    })

    it('step 1 visible at step 1', () => {
      expect(isFragmentVisible(1, undefined, 1)).toBe(true)
    })

    it('step 0 always visible', () => {
      expect(isFragmentVisible(0, undefined, 0)).toBe(true)
    })
  })

  describe('scalar step with exit', () => {
    it('hidden before step', () => {
      expect(isFragmentVisible(2, 4, 1)).toBe(false)
    })

    it('visible between step and exit', () => {
      expect(isFragmentVisible(2, 4, 2)).toBe(true)
      expect(isFragmentVisible(2, 4, 3)).toBe(true)
    })

    it('hidden at exit step', () => {
      expect(isFragmentVisible(2, 4, 4)).toBe(false)
    })

    it('hidden after exit', () => {
      expect(isFragmentVisible(2, 4, 5)).toBe(false)
    })
  })

  describe('array step', () => {
    it('visible only at listed steps', () => {
      const steps = [1, 3, 5]
      expect(isFragmentVisible(steps, undefined, 0)).toBe(false)
      expect(isFragmentVisible(steps, undefined, 1)).toBe(true)
      expect(isFragmentVisible(steps, undefined, 2)).toBe(false)
      expect(isFragmentVisible(steps, undefined, 3)).toBe(true)
      expect(isFragmentVisible(steps, undefined, 4)).toBe(false)
      expect(isFragmentVisible(steps, undefined, 5)).toBe(true)
      expect(isFragmentVisible(steps, undefined, 6)).toBe(false)
    })
  })
})
