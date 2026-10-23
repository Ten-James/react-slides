import type { ReactNode } from 'react'
import { useSlide, useSlideSteps } from '../hooks.js'
import type { CodeStepperProps } from '../types.js'

/**
 * Progressive code reveal. Each CodeStep maps to one presentation step
 * (reserved on the slide, so `<Slide>` needs no `steps` prop).
 * BYO highlighter component, or falls back to plain <pre><code>.
 */
export function CodeStepper({
  children: code,
  language = '',
  highlighter: Highlighter,
  steps,
}: CodeStepperProps): ReactNode {
  const { stepIndex } = useSlide()
  useSlideSteps(steps.length)

  const allLines = code.split('\n')
  const currentStepIndex = Math.max(0, Math.min(stepIndex - 1, steps.length - 1))
  const currentStep = steps[currentStepIndex]

  if (!currentStep) {
    // No steps defined or stepIndex 0 — show all code plain
    if (Highlighter) {
      const lines = allLines.map((_, i) => ({
        number: i + 1,
        highlighted: false,
        dimmed: false,
      }))
      return <Highlighter code={code} language={language} lines={lines} />
    }
    return (
      <pre>
        <code className={language ? `language-${language}` : undefined}>{code}</code>
      </pre>
    )
  }

  // Determine visible range
  const [from, to] = currentStep.lines ?? [1, allLines.length]
  const visibleCode = allLines.slice(from - 1, to).join('\n')
  const highlightSet = new Set(currentStep.highlight ?? [])

  // Build line metadata
  const lines = allLines.slice(from - 1, to).map((_, i) => {
    const lineNum = from + i
    const highlighted = highlightSet.has(lineNum)
    const dimmed = highlightSet.size > 0 && !highlighted
    return { number: lineNum, highlighted, dimmed }
  })

  if (Highlighter) {
    return (
      <div data-code-stepper data-step={stepIndex}>
        <Highlighter code={visibleCode} language={language} lines={lines} />
        {currentStep.annotation && (
          <div data-annotation data-annotation-line={currentStep.annotationLine}>
            {currentStep.annotation}
          </div>
        )}
      </div>
    )
  }

  return (
    <div data-code-stepper data-step={stepIndex}>
      <pre>
        <code className={language ? `language-${language}` : undefined}>
          {visibleCode}
        </code>
      </pre>
      {currentStep.annotation && (
        <div data-annotation data-annotation-line={currentStep.annotationLine}>
          {currentStep.annotation}
        </div>
      )}
    </div>
  )
}
