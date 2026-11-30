import { useEffect, useRef, useState } from 'react'
import type { ComponentType, CSSProperties } from 'react'
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import {
  CodeStepper,
  DiagramRegion,
  DiagramStepper,
  Fragment,
  Presentation,
  Slide,
  usePresentation,
  type HighlighterProps,
} from '@react-slides/core'
import { ThemeProvider, hacker } from '@react-slides/themes'
import { regionFadeIn } from '@react-slides/plugin-motion'
import { useShikiHighlighter } from '@react-slides/plugin-shiki'
import { SlideStage, useDeck } from '../stage/SlideStage'
import { heroTheme } from './brand-themes'

const W = 1600
const H = 1000
const INTERVAL = 2300

/** Slide count and the primitive each slide shows off. Steps must match the slides below. */
const SLIDES = [
  { steps: 1, label: '<Slide>' },
  { steps: 3, label: '<Fragment>' },
  { steps: 2, label: '<CodeStepper>' },
  { steps: 3, label: '<DiagramStepper>' },
  { steps: 0, label: '<ThemeProvider>' },
]

const slideStyle: CSSProperties = {
  position: 'relative',
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'flex-start',
  gap: '2.5rem',
  padding: '6rem 7rem',
  background: 'var(--rs-bg)',
  color: 'var(--rs-fg)',
  fontFamily: 'var(--rs-font-body)',
  overflow: 'hidden',
}

const accent = { color: 'var(--rs-accent)' }
const muted = { color: 'var(--rs-muted)' }

const CODE = `function Talk() {
  return (
    <Presentation>
      <Slide>
        <h1>Hello, meetup.</h1>
      </Slide>
    </Presentation>
  )
}`

/** Steps the deck on a timer. Loops back to the start after the last step. */
function Autopilot({ enabled }: { enabled: boolean }) {
  const { slideIndex, stepIndex, next, goTo } = usePresentation()
  const pos = useRef(`${String(slideIndex)}:${String(stepIndex)}`)
  const last = useRef<string | null>(null)

  useEffect(() => {
    pos.current = `${String(slideIndex)}:${String(stepIndex)}`
  }, [slideIndex, stepIndex])

  useEffect(() => {
    if (!enabled) return
    const id = window.setInterval(() => {
      if (last.current === pos.current) {
        // next() did nothing last tick, so we are at the end
        last.current = null
        goTo(0, 0)
        return
      }
      last.current = pos.current
      next()
    }, INTERVAL)
    return () => window.clearInterval(id)
  }, [enabled, next, goTo])

  return null
}

const box = { fill: '#1f1f1f', stroke: '#3a3a3a', strokeWidth: 3 }
const label = { fill: '#f3f3ee', fontSize: 34, fontFamily: '"Geist Mono Variable", monospace' }

function Deck({ autoplay, highlighter }: { autoplay: boolean; highlighter: ComponentType<HighlighterProps> }) {
  return (
    <>
      <Autopilot enabled={autoplay} />

      <Slide steps={1}>
        <h1>
          Hello, <span style={accent}>meetup.</span>
        </h1>
        <Fragment>
          <p style={muted}>This deck is a React component. Press the arrow key.</p>
        </Fragment>
      </Slide>

      <Slide steps={3}>
        <h2>Bullets that wait their turn</h2>
        <div style={{ display: 'grid', gap: '1.4rem' }}>
          {['Wrap it in a Fragment', 'Press the arrow key', 'It shows up, on cue'].map((text, i) => (
            <Fragment key={text} step={i + 1}>
              <p style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <span
                  style={{
                    display: 'inline-grid',
                    placeItems: 'center',
                    width: '3.6rem',
                    height: '3.6rem',
                    borderRadius: '999px',
                    background: 'var(--rs-accent)',
                    color: '#161412',
                    fontWeight: 700,
                    fontSize: '1.8rem',
                  }}
                >
                  {i + 1}
                </span>
                {text}
              </p>
            </Fragment>
          ))}
        </div>
      </Slide>

      <Slide steps={2}>
        <h2>Walk through code, line by line</h2>
        <div style={{ width: '100%', fontSize: 'var(--rs-font-size-code)' }}>
          <CodeStepper
            language="tsx"
            highlighter={highlighter}
            steps={[
              { lines: [1, 9], highlight: [3, 7] },
              { lines: [1, 9], highlight: [4, 5, 6] },
            ]}
          >
            {CODE}
          </CodeStepper>
        </div>
      </Slide>

      <Slide steps={3}>
        <h2>Diagrams that build themselves</h2>
        <DiagramStepper
          animation={regionFadeIn}
          steps={[{ show: ['a'] }, { show: ['b', 'ab'] }, { show: ['c', 'bc'], highlight: ['c'] }]}
        >
          <svg viewBox="0 0 1360 220" width="1360" role="img" aria-label="slides.tsx flows into the state machine, then to the screen">
            <DiagramRegion id="a">
              <rect x="0" y="40" width="340" height="140" rx="26" {...box} />
              <text x="170" y="122" textAnchor="middle" {...label}>slides.tsx</text>
            </DiagramRegion>
            <DiagramRegion id="ab">
              <line x1="350" y1="110" x2="490" y2="110" stroke="#9b9b96" strokeWidth="4" />
              <polygon points="490,96 512,110 490,124" fill="#9b9b96" />
            </DiagramRegion>
            <DiagramRegion id="b">
              <rect x="520" y="40" width="340" height="140" rx="26" {...box} />
              <text x="690" y="122" textAnchor="middle" {...label}>state machine</text>
            </DiagramRegion>
            <DiagramRegion id="bc">
              <line x1="870" y1="110" x2="1000" y2="110" stroke="#9b9b96" strokeWidth="4" />
              <polygon points="1000,96 1022,110 1000,124" fill="#9b9b96" />
            </DiagramRegion>
            <DiagramRegion id="c">
              <rect x="1020" y="40" width="340" height="140" rx="26" fill="#ff5b2e" />
              <text x="1190" y="122" textAnchor="middle" {...label} fill="#161412">your screen</text>
            </DiagramRegion>
          </svg>
        </DiagramStepper>
      </Slide>

      <Slide steps={0}>
        <ThemeProvider theme={hacker} reset={false}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '2rem',
              padding: '6rem 7rem',
              background: 'var(--rs-bg)',
              fontFamily: 'var(--rs-font-heading)',
            }}
          >
            <h2 style={{ fontSize: '5rem', color: 'var(--rs-accent)' }}>One prop, new look.</h2>
            <p style={{ fontSize: '2.2rem', color: 'var(--rs-fg)' }}>
              This slide uses the built-in <code>hacker</code> theme.
            </p>
          </div>
        </ThemeProvider>
      </Slide>
    </>
  )
}

export function HeroDeck() {
  const deck = useDeck()
  const highlighter = useShikiHighlighter({ theme: 'vesper', langs: ['tsx'] })
  const rootRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [manual, setManual] = useState(false)
  const [reduced, setReduced] = useState(true)

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const autoplay = inView && !hovered && !manual && !reduced
  const { slideIndex, stepIndex } = deck.position
  const current = SLIDES[slideIndex]

  const take = (fn: () => void) => () => {
    setManual(true)
    fn()
  }

  return (
    <div
      ref={rootRef}
      className="hero-deck"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div className="hero-deck-card">
        <SlideStage
          width={W}
          height={H}
          label="Live react-slides deck. Focus it and use the arrow keys."
          onKey={(dir) => {
            setManual(true)
            if (dir === 'next') deck.next()
            else deck.prev()
          }}
        >
          <ThemeProvider theme={heroTheme} reset={false}>
            <Presentation plugins={deck.plugins} slideStyle={slideStyle} onStepChange={deck.onStepChange}>
              <Deck autoplay={autoplay} highlighter={highlighter} />
            </Presentation>
          </ThemeProvider>
        </SlideStage>
      </div>

      <div className="hero-deck-controls">
        <button type="button" className="deck-btn deck-btn-icon" onClick={take(deck.prev)} aria-label="Previous step">
          <CaretLeftIcon size={16} weight="bold" />
        </button>
        <button type="button" className="deck-btn deck-btn-icon" onClick={take(deck.next)} aria-label="Next step">
          <CaretRightIcon size={16} weight="bold" />
        </button>
        <div className="hero-progress" role="group" aria-label="Slides">
          {SLIDES.map((s, i) => {
            const fill = i < slideIndex ? 1 : i > slideIndex ? 0 : s.steps === 0 ? 1 : stepIndex / s.steps
            return (
              <button
                key={s.label}
                type="button"
                className="hero-progress-seg"
                aria-label={`Go to slide ${String(i + 1)}`}
                aria-current={i === slideIndex ? 'step' : undefined}
                onClick={take(() => deck.goTo(i, 0))}
              >
                <span style={{ transform: `scaleX(${String(Math.max(fill, i === slideIndex ? 0.08 : 0))})` }} />
              </button>
            )
          })}
        </div>
        <code className="hero-deck-label" aria-live="polite">
          {current?.label}
        </code>
      </div>
    </div>
  )
}
