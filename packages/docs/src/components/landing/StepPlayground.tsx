import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { ArrowCounterClockwiseIcon, CaretRightIcon } from '@phosphor-icons/react'
import { Fragment, Presentation, Slide } from '@react-slides/core'
import { ThemeProvider } from '@react-slides/themes'
import { SlideStage, useDeck } from '../stage/SlideStage'
import { paperTheme } from './brand-themes'

export const PLAYGROUND_CODE = `<Slide>
  <h2>Three things I learned</h2>
  <Fragment><p>Ship small</p></Fragment>
  <Fragment><p>Write it down</p></Fragment>
  <Fragment><p>Rehearse twice</p></Fragment>
</Slide>`

const ITEMS = ['Ship small', 'Write it down', 'Rehearse twice']
/** Code line (1-based) that each step reveals. */
const LINE_FOR_STEP = [2, 3, 4, 5]

const slideStyle: CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  gap: '2rem',
  padding: '6rem 7rem',
  background: 'var(--rs-bg)',
  color: 'var(--rs-fg)',
}

interface Props {
  /** Build-time Shiki HTML for PLAYGROUND_CODE. */
  codeHtml: string
}

/** Code on one side, the slide it produces on the other, stepping together. */
export function StepPlayground({ codeHtml }: Props) {
  const deck = useDeck()
  const codeRef = useRef<HTMLDivElement>(null)
  const step = deck.position.stepIndex
  const total = ITEMS.length

  useEffect(() => {
    const lines = codeRef.current?.querySelectorAll<HTMLElement>('.line')
    if (!lines) return
    const active = LINE_FOR_STEP[step]!
    lines.forEach((line, i) => {
      const n = i + 1
      line.toggleAttribute('data-active', n === active)
      line.toggleAttribute('data-waiting', n > active && n < lines.length)
    })
  }, [step, codeHtml])

  return (
    <div className="playground">
      <div className="playground-code" ref={codeRef} dangerouslySetInnerHTML={{ __html: codeHtml }} />

      <div className="playground-slide">
        <SlideStage
          width={1600}
          height={1000}
          label="Fragment demo. Focus it and use the arrow keys."
          onKey={(dir) => (dir === 'next' ? deck.next() : deck.prev())}
        >
          <ThemeProvider theme={paperTheme} reset={false}>
            <Presentation plugins={deck.plugins} slideStyle={slideStyle} onStepChange={deck.onStepChange}>
              <Slide steps={total}>
                <h2>Three things I learned</h2>
                {ITEMS.map((item, i) => (
                  <Fragment key={item} step={i + 1}>
                    <p style={{ display: 'flex', alignItems: 'baseline', gap: '1.25rem' }}>
                      <span style={{ color: 'var(--rs-accent)', fontWeight: 700 }}>{i + 1}.</span>
                      {item}
                    </p>
                  </Fragment>
                ))}
              </Slide>
            </Presentation>
          </ThemeProvider>
        </SlideStage>
      </div>

      <div className="playground-controls deck-controls">
        <button
          type="button"
          className="deck-btn"
          data-variant="primary"
          onClick={deck.next}
          disabled={step >= total}
        >
          Next step <CaretRightIcon size={14} weight="bold" />
        </button>
        <button type="button" className="deck-btn deck-btn-icon" onClick={() => deck.goTo(0, 0)} aria-label="Start over">
          <ArrowCounterClockwiseIcon size={16} weight="bold" />
        </button>
        <div className="step-dots" role="group" aria-label="Jump to step">
          {Array.from({ length: total + 1 }, (_, i) => (
            <button
              key={i}
              type="button"
              className="step-dot"
              aria-label={`Step ${String(i)}`}
              data-active={i === step ? '' : undefined}
              data-done={i < step ? '' : undefined}
              onClick={() => deck.goTo(0, i)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
