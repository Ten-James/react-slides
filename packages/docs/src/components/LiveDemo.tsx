import { useEffect, useState, type CSSProperties } from 'react'
import { ArrowCounterClockwiseIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { Presentation, Slide, useSlide } from '@react-slides/core'
import { ThemeProvider, dark } from '@react-slides/themes'
import { DEMOS } from './demo-registry'
import { SlideStage, demoSlideStyle, useDeck } from './stage/SlideStage'

/** Same canvas as the viewer, so demos match what a real deck renders. */
const NATIVE_W = 1920
const NATIVE_H = 1080

const bleed = (align: 'center' | 'start'): CSSProperties => ({
  ...demoSlideStyle,
  padding: 0,
  alignItems: 'stretch',
  textAlign: align === 'center' ? 'center' : 'left',
})
const BLEED = { center: bleed('center'), start: bleed('start') }

/** Reports the slide's step count (explicit or inferred) to the controls. */
function StepProbe({ onTotal }: { onTotal: (n: number) => void }) {
  const { totalSteps } = useSlide()
  useEffect(() => onTotal(totalSteps), [totalSteps, onTotal])
  return null
}

export interface LiveDemoProps {
  demoId: string
}

/** Inline, keyboard-focusable preview of one registry demo. */
export function LiveDemo({ demoId }: LiveDemoProps) {
  const demo = DEMOS[demoId]
  const deck = useDeck()
  const [total, setTotal] = useState(demo?.steps ?? 0)

  if (!demo) {
    return <p className="demo-missing">Demo “{demoId}” is not in the registry.</p>
  }

  const step = deck.position.stepIndex
  const stepped = total > 0
  const Content = demo.render

  return (
    <>
      <div className="demo-desk">
        <SlideStage
          width={NATIVE_W}
          height={NATIVE_H}
          label={stepped ? 'Live demo. Focus and use the arrow keys to step.' : 'Live demo'}
          className="demo-slide"
          onKey={stepped ? (dir) => (dir === 'next' ? deck.next() : deck.prev()) : undefined}
        >
          <ThemeProvider theme={demo.theme ?? dark} reset={false}>
            <Presentation plugins={deck.plugins} slideStyle={demo.bleed ? BLEED[demo.bleed] : demoSlideStyle} onStepChange={deck.onStepChange}>
              <Slide steps={demo.steps} layout={demo.layout}>
                <StepProbe onTotal={setTotal} />
                {Content()}
              </Slide>
            </Presentation>
          </ThemeProvider>
        </SlideStage>
      </div>

      {stepped && (
        <div className="deck-controls demo-controls">
          <button
            type="button"
            className="deck-btn deck-btn-icon"
            onClick={deck.prev}
            disabled={step === 0}
            aria-label="Previous step"
          >
            <CaretLeftIcon size={16} weight="bold" />
          </button>
          <button type="button" className="deck-btn" data-variant="primary" onClick={deck.next} disabled={step >= total}>
            Next step
            <CaretRightIcon size={14} weight="bold" />
          </button>
          <button
            type="button"
            className="deck-btn deck-btn-icon"
            onClick={() => deck.goTo(0, 0)}
            disabled={step === 0}
            aria-label="Restart"
          >
            <ArrowCounterClockwiseIcon size={16} weight="bold" />
          </button>
          <div className="step-dots" role="group" aria-label="Jump to step">
            {Array.from({ length: total + 1 }, (_, i) => (
              <button
                key={i}
                type="button"
                className="step-dot"
                aria-label={i === 0 ? 'Start' : `Step ${String(i)}`}
                aria-current={i === step ? 'step' : undefined}
                data-active={i === step ? '' : undefined}
                data-done={i < step ? '' : undefined}
                onClick={() => deck.goTo(0, i)}
              />
            ))}
          </div>
        </div>
      )}
    </>
  )
}
