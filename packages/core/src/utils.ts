/**
 * Determines whether a fragment is visible at the given step.
 *
 * - Array step: visible only when currentStep is one of the listed values
 * - Scalar step with exit: visible when currentStep >= step AND currentStep < exit
 * - Scalar step without exit: visible when currentStep >= step
 */
export function isFragmentVisible(
  step: number | number[],
  exit: number | undefined,
  currentStep: number,
): boolean {
  if (Array.isArray(step)) return step.includes(currentStep)
  if (exit !== undefined) return currentStep >= step && currentStep < exit
  return currentStep >= step
}
