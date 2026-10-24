import type { ReactNode } from 'react'
import { useSlide, useSlideSteps } from '../hooks.js'
import type { CodeDiffProps } from '../types.js'

/**
 * Code snapshot stepper. Each step is a complete code snapshot.
 * Renders the current step's code via the highlighter component.
 * Reserves one slide step per snapshot.
 */
export function CodeDiff({
  highlighter: Highlighter,
  steps,
}: CodeDiffProps): ReactNode {
  const { stepIndex } = useSlide()
  useSlideSteps(steps.length)

  const currentStepIndex = Math.max(0, Math.min(stepIndex - 1, steps.length - 1))
  const currentStep = steps[currentStepIndex]

  if (!currentStep) return null

  const { code, highlight } = currentStep
  const allLines = code.split('\n')
  const highlightSet = new Set(highlight ?? [])

  const lines = allLines.map((_, i) => {
    const lineNum = i + 1
    const highlighted = highlightSet.has(lineNum)
    const dimmed = highlightSet.size > 0 && !highlighted
    return { number: lineNum, highlighted, dimmed }
  })

  if (Highlighter) {
    return (
      <div data-code-diff data-step={stepIndex}>
        <Highlighter code={code} language="" lines={lines} />
      </div>
    )
  }

  return (
    <div data-code-diff data-step={stepIndex}>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  )
}
