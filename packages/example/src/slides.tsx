import {
  Presentation,
  Slide,
  Fragment,
  FragmentGroup,
  CodeStepper,
  CodeDiff,
  DiagramStepper,
  DiagramRegion,
  usePresentation,
  useSlide,
} from '@react-slides/core'
import { PresentationViewer, keyboard, touch } from '@react-slides/viewer'
import { ThemeProvider, dark } from '@react-slides/themes'
import { ShikiHighlighter } from '@react-slides/plugin-shiki'
import { MermaidAdapter } from '@react-slides/plugin-mermaid'
import { MotionFragment, fadeIn, slideUp, scaleIn } from '@react-slides/plugin-motion'

// ---------------------------------------------------------------------------
// Helper components
// ---------------------------------------------------------------------------

/** Displays a progress bar reflecting the current slide position. */
function ProgressBar() {
  const { slideIndex, totalSlides } = usePresentation()
  const progress = totalSlides > 1 ? (slideIndex / (totalSlides - 1)) * 100 : 0

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        width: '100%',
        height: '6px',
        background: 'var(--rs-border)',
      }}
    >
      <div
        style={{
          width: `${progress}%`,
          height: '100%',
          background: 'var(--rs-accent)',
          transition: 'width 0.3s ease',
          borderRadius: '0 3px 3px 0',
        }}
      />
    </div>
  )
}

/** Simple two-column CSS grid layout. */
function TwoColumnLayout({
  left,
  right,
  gap = '3rem',
}: {
  left: React.ReactNode
  right: React.ReactNode
  gap?: string
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap,
        alignItems: 'start',
        width: '100%',
      }}
    >
      <div>{left}</div>
      <div>{right}</div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Shared inline styles
// ---------------------------------------------------------------------------

const slideStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  padding: 'var(--rs-spacing-slide)',
  boxSizing: 'border-box',
  background: 'var(--rs-bg)',
  color: 'var(--rs-fg)',
  fontFamily: 'var(--rs-font-body)',
  fontSize: 'var(--rs-font-size-body)',
}

const headingStyle: React.CSSProperties = {
  fontFamily: 'var(--rs-font-heading)',
  fontSize: 'var(--rs-font-size-h1)',
  fontWeight: 700,
  margin: '0 0 1rem',
  color: 'var(--rs-fg)',
}

const h2Style: React.CSSProperties = {
  fontFamily: 'var(--rs-font-heading)',
  fontSize: 'var(--rs-font-size-h2)',
  fontWeight: 600,
  margin: '0 0 2rem',
  color: 'var(--rs-fg)',
}

const h3Style: React.CSSProperties = {
  fontFamily: 'var(--rs-font-heading)',
  fontSize: 'var(--rs-font-size-h3)',
  fontWeight: 600,
  margin: '0 0 1.5rem',
  color: 'var(--rs-fg)',
}

const codeBlockStyle: React.CSSProperties = {
  background: 'var(--rs-code-bg)',
  borderRadius: 'var(--rs-radius)',
  padding: '1.5rem',
  fontFamily: 'var(--rs-font-code)',
  fontSize: 'var(--rs-font-size-code)',
  overflow: 'auto',
}

const accentText: React.CSSProperties = {
  color: 'var(--rs-accent)',
}

const mutedText: React.CSSProperties = {
  color: 'var(--rs-muted)',
  fontSize: '1.25rem',
}

const bulletStyle: React.CSSProperties = {
  margin: '0.75rem 0',
  lineHeight: 1.6,
}

// ---------------------------------------------------------------------------
// Slide-level helper that shows step information
// ---------------------------------------------------------------------------

function StepIndicator() {
  const { stepIndex, totalSteps } = useSlide()
  if (totalSteps === 0) return null
  return (
    <div
      style={{
        position: 'absolute',
        bottom: '1.5rem',
        right: '2rem',
        fontSize: '0.9rem',
        color: 'var(--rs-muted)',
        fontFamily: 'var(--rs-font-code)',
      }}
    >
      step {stepIndex}/{totalSteps}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Demo Presentation
// ---------------------------------------------------------------------------

export default function DemoPresentation() {
  return (
    <ThemeProvider theme={dark}>
      <PresentationViewer
        controls={[keyboard(), touch()]}
        viewport={{ width: 1920, height: 1080 }}
      >
        {/* ================================================================
            Slide 1: Title
        ================================================================ */}
        <Slide id="title">
          <div
            style={{
              ...slideStyle,
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <h1 style={{ ...headingStyle, fontSize: '4rem', marginBottom: '1.5rem' }}>
              Building Modern React Apps
            </h1>
            <Fragment>
              <p style={{ ...mutedText, fontSize: '1.75rem' }}>
                Patterns, performance, and developer experience
              </p>
            </Fragment>
          </div>
        </Slide>

        {/* ================================================================
            Slide 2: Fragment auto-inference (bullets appear one by one)
        ================================================================ */}
        <Slide id="why-react">
          <div style={slideStyle}>
            <h2 style={h2Style}>Why React in 2026?</h2>
            <Fragment>
              <p style={bulletStyle}>
                <span style={accentText}>Component model</span> — composable,
                testable UI building blocks that scale from prototypes to
                production
              </p>
            </Fragment>
            <Fragment>
              <p style={bulletStyle}>
                <span style={accentText}>Server Components</span> — stream HTML
                from the server while keeping client interactivity exactly where
                you need it
              </p>
            </Fragment>
            <Fragment>
              <p style={bulletStyle}>
                <span style={accentText}>Ecosystem maturity</span> — robust
                tooling, extensive libraries, and a community that has weathered
                every paradigm shift
              </p>
            </Fragment>
          </div>
        </Slide>

        {/* ================================================================
            Slide 3: Fragment with exit — items appear then disappear
        ================================================================ */}
        <Slide id="what-we-cover">
          <div style={slideStyle}>
            <h2 style={h2Style}>What We'll Cover</h2>
            <Fragment step={1} exit={2}>
              <p style={bulletStyle}>Hooks and state management</p>
            </Fragment>
            <Fragment step={2} exit={3}>
              <p style={bulletStyle}>Component architecture and patterns</p>
            </Fragment>
            <Fragment step={3} exit={4}>
              <p style={bulletStyle}>Performance optimization techniques</p>
            </Fragment>
            <Fragment step={4}>
              <div
                style={{
                  padding: '2rem',
                  background: 'var(--rs-highlight-bg)',
                  borderRadius: 'var(--rs-radius)',
                  border: '1px solid var(--rs-accent)',
                }}
              >
                <p style={{ margin: 0 }}>
                  All three topics — hooks, architecture, and performance — work
                  together to create maintainable, fast React applications.
                </p>
              </div>
            </Fragment>
          </div>
        </Slide>

        {/* ================================================================
            Slide 4: FragmentGroup — two items appearing together
        ================================================================ */}
        <Slide id="fragment-group">
          <div style={slideStyle}>
            <h2 style={h2Style}>Core Principles</h2>
            <FragmentGroup>
              <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem' }}>
                <div
                  style={{
                    flex: 1,
                    padding: '1.5rem',
                    background: 'var(--rs-code-bg)',
                    borderRadius: 'var(--rs-radius)',
                  }}
                >
                  <h3 style={{ ...h3Style, color: 'var(--rs-accent)' }}>Composition</h3>
                  <p style={{ margin: 0 }}>
                    Build complex UIs from small, focused components. Each piece
                    does one thing well, and they combine like LEGO bricks.
                  </p>
                </div>
                <div
                  style={{
                    flex: 1,
                    padding: '1.5rem',
                    background: 'var(--rs-code-bg)',
                    borderRadius: 'var(--rs-radius)',
                  }}
                >
                  <h3 style={{ ...h3Style, color: 'var(--rs-accent)' }}>Unidirectional Data Flow</h3>
                  <p style={{ margin: 0 }}>
                    Data flows down through props, events flow up through
                    callbacks. This predictable pattern makes debugging
                    straightforward.
                  </p>
                </div>
              </div>
            </FragmentGroup>
            <Fragment>
              <p style={mutedText}>
                These two principles underpin every pattern we will explore today.
              </p>
            </Fragment>
          </div>
        </Slide>

        {/* ================================================================
            Slide 5: Mixed auto + explicit step fragments
        ================================================================ */}
        <Slide id="mixed-steps">
          <div style={slideStyle}>
            <h2 style={h2Style}>State Management Spectrum</h2>
            <Fragment>
              <p style={bulletStyle}>
                <strong>Local state</strong> — useState and useReducer for
                component-scoped data
              </p>
            </Fragment>
            <Fragment step={3}>
              <p style={bulletStyle}>
                <strong>Global state</strong> — context, Zustand, or Jotai for
                cross-cutting concerns
              </p>
            </Fragment>
            <Fragment>
              <p style={bulletStyle}>
                <strong>Server state</strong> — TanStack Query or SWR for
                async data fetching and caching
              </p>
            </Fragment>
            <Fragment step={4}>
              <div
                style={{
                  marginTop: '1rem',
                  padding: '1rem 1.5rem',
                  background: 'var(--rs-highlight-bg)',
                  borderRadius: 'var(--rs-radius)',
                }}
              >
                <p style={{ margin: 0, fontStyle: 'italic' }}>
                  Choose the simplest tool that solves the problem — don't reach
                  for global state until local state genuinely fails you.
                </p>
              </div>
            </Fragment>
          </div>
        </Slide>

        {/* ================================================================
            Slide 6: CodeStepper with Shiki — useState example, 3 steps
        ================================================================ */}
        <Slide id="code-stepper" steps={3}>
          <div style={slideStyle}>
            <h2 style={h2Style}>useState in Action</h2>
            <div style={codeBlockStyle}>
              <CodeStepper
                language="tsx"
                highlighter={ShikiHighlighter}
                steps={[
                  {
                    lines: [1, 3] as [number, number],
                    highlight: [1, 2, 3],
                    annotation: 'Import the hook and declare your component',
                    annotationLine: 3,
                  },
                  {
                    lines: [1, 8] as [number, number],
                    highlight: [4],
                    annotation: 'Initialize state with a default value',
                    annotationLine: 4,
                  },
                  {
                    lines: [1, 14] as [number, number],
                    highlight: [7, 8, 9],
                    annotation: 'Render the count and wire up the handler',
                    annotationLine: 9,
                  },
                ]}
              >{`import { useState } from 'react'

function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(c => c + 1)}>
        Increment
      </button>
    </div>
  )
}`}</CodeStepper>
            </div>
          </div>
        </Slide>

        {/* ================================================================
            Slide 7: CodeDiff — class component to hooks refactor
        ================================================================ */}
        <Slide id="code-diff" steps={3}>
          <div style={slideStyle}>
            <h2 style={h2Style}>Refactoring: Class to Hooks</h2>
            <div style={codeBlockStyle}>
              <CodeDiff
                highlighter={ShikiHighlighter}
                steps={[
                  {
                    code: `class Timer extends React.Component {
  state = { seconds: 0 }

  componentDidMount() {
    this.interval = setInterval(() => {
      this.setState(s => ({ seconds: s.seconds + 1 }))
    }, 1000)
  }

  componentWillUnmount() {
    clearInterval(this.interval)
  }

  render() {
    return <p>Elapsed: {this.state.seconds}s</p>
  }
}`,
                    highlight: [4, 5, 6, 7, 8, 10, 11, 12],
                  },
                  {
                    code: `function Timer() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds(s => s + 1)
    }, 1000)
    return () => clearInterval(id)
  }, [])

  return <p>Elapsed: {seconds}s</p>
}`,
                    highlight: [2, 4, 5, 6, 7, 8, 9],
                  },
                  {
                    code: `function Timer() {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds(s => s + 1)
    }, 1000)
    return () => clearInterval(id)
  }, [])

  return <p>Elapsed: {seconds}s</p>
}

// 17 lines → 13 lines
// Lifecycle scattered across methods → colocated in one effect
// 'this' context concerns → gone`,
                    highlight: [15, 16, 17],
                  },
                ]}
              />
            </div>
          </div>
        </Slide>

        {/* ================================================================
            Slide 8: DiagramStepper + DiagramRegion (inline SVG)
            Architecture: Client → API → Database
        ================================================================ */}
        <Slide id="architecture" steps={3}>
          <div style={slideStyle}>
            <h2 style={h2Style}>Application Architecture</h2>
            <DiagramStepper
              steps={[
                { show: ['client'] },
                { show: ['api', 'arrow-client-api'] },
                { show: ['database', 'arrow-api-db'], highlight: ['database'] },
              ]}
            >
              <svg
                viewBox="0 0 900 260"
                style={{ width: '100%', maxWidth: '800px' }}
              >
                {/* Client box */}
                <DiagramRegion id="client">
                  <rect
                    x="20"
                    y="80"
                    width="200"
                    height="100"
                    rx="12"
                    fill="var(--rs-code-bg)"
                    stroke="var(--rs-accent)"
                    strokeWidth="2"
                  />
                  <text
                    x="120"
                    y="138"
                    textAnchor="middle"
                    fill="var(--rs-fg)"
                    fontSize="22"
                    fontFamily="var(--rs-font-heading)"
                  >
                    React Client
                  </text>
                </DiagramRegion>

                {/* Arrow: Client → API */}
                <DiagramRegion id="arrow-client-api">
                  <line
                    x1="220"
                    y1="130"
                    x2="330"
                    y2="130"
                    stroke="var(--rs-muted)"
                    strokeWidth="2"
                    markerEnd="url(#arrowhead)"
                  />
                  <text
                    x="275"
                    y="118"
                    textAnchor="middle"
                    fill="var(--rs-muted)"
                    fontSize="14"
                    fontFamily="var(--rs-font-code)"
                  >
                    HTTPS
                  </text>
                </DiagramRegion>

                {/* API box */}
                <DiagramRegion id="api">
                  <rect
                    x="340"
                    y="80"
                    width="200"
                    height="100"
                    rx="12"
                    fill="var(--rs-code-bg)"
                    stroke="var(--rs-accent)"
                    strokeWidth="2"
                  />
                  <text
                    x="440"
                    y="138"
                    textAnchor="middle"
                    fill="var(--rs-fg)"
                    fontSize="22"
                    fontFamily="var(--rs-font-heading)"
                  >
                    API Server
                  </text>
                </DiagramRegion>

                {/* Arrow: API → Database */}
                <DiagramRegion id="arrow-api-db">
                  <line
                    x1="540"
                    y1="130"
                    x2="650"
                    y2="130"
                    stroke="var(--rs-muted)"
                    strokeWidth="2"
                    markerEnd="url(#arrowhead)"
                  />
                  <text
                    x="595"
                    y="118"
                    textAnchor="middle"
                    fill="var(--rs-muted)"
                    fontSize="14"
                    fontFamily="var(--rs-font-code)"
                  >
                    SQL
                  </text>
                </DiagramRegion>

                {/* Database box */}
                <DiagramRegion id="database">
                  <rect
                    x="660"
                    y="80"
                    width="200"
                    height="100"
                    rx="12"
                    fill="var(--rs-code-bg)"
                    stroke="var(--rs-accent)"
                    strokeWidth="2"
                  />
                  <text
                    x="760"
                    y="138"
                    textAnchor="middle"
                    fill="var(--rs-fg)"
                    fontSize="22"
                    fontFamily="var(--rs-font-heading)"
                  >
                    PostgreSQL
                  </text>
                </DiagramRegion>

                {/* Arrowhead marker definition */}
                <defs>
                  <marker
                    id="arrowhead"
                    markerWidth="10"
                    markerHeight="7"
                    refX="10"
                    refY="3.5"
                    orient="auto"
                  >
                    <polygon
                      points="0 0, 10 3.5, 0 7"
                      fill="var(--rs-muted)"
                    />
                  </marker>
                </defs>
              </svg>
            </DiagramStepper>
          </div>
        </Slide>

        {/* ================================================================
            Slide 9: Mermaid integration with progressive reveal
        ================================================================ */}
        <Slide id="mermaid" steps={3}>
          <div style={slideStyle}>
            <h2 style={h2Style}>Data Flow: Mermaid Diagram</h2>
            <DiagramStepper
              steps={[
                { show: ['user-action', 'dispatch'] },
                { show: ['reducer', 'new-state'] },
                { show: ['re-render'], highlight: ['re-render'] },
              ]}
            >
              <MermaidAdapter
                chart={`graph LR
  A[User Action] -->|dispatch| B[Reducer]
  B -->|returns| C[New State]
  C -->|triggers| D[Re-render]`}
                regionMap={{
                  A: 'user-action',
                  B: 'reducer',
                  C: 'new-state',
                  D: 're-render',
                  'A-B': 'dispatch',
                  'B-C': 'new-state',
                  'C-D': 're-render',
                }}
                config={{ theme: 'dark' }}
              />
            </DiagramStepper>
          </div>
        </Slide>

        {/* ================================================================
            Slide 10: Two-column layout — text + code
        ================================================================ */}
        <Slide id="two-column">
          <div style={slideStyle}>
            <h2 style={h2Style}>Custom Hooks</h2>
            <TwoColumnLayout
              left={
                <>
                  <Fragment>
                    <p style={bulletStyle}>
                      Extract reusable logic into custom hooks to keep components
                      focused on rendering.
                    </p>
                  </Fragment>
                  <Fragment>
                    <p style={bulletStyle}>
                      Hooks compose naturally — call other hooks inside your
                      custom hook to build layers of abstraction.
                    </p>
                  </Fragment>
                  <Fragment>
                    <p style={bulletStyle}>
                      The <code style={accentText}>use</code> prefix is a
                      convention that lets React enforce the rules of hooks at
                      lint time.
                    </p>
                  </Fragment>
                </>
              }
              right={
                <div style={codeBlockStyle}>
                  <pre
                    style={{
                      margin: 0,
                      fontFamily: 'var(--rs-font-code)',
                      fontSize: 'var(--rs-font-size-code)',
                      lineHeight: 1.6,
                    }}
                  >
                    <code>{`function useWindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  })

  useEffect(() => {
    const onResize = () =>
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    window.addEventListener('resize', onResize)
    return () =>
      window.removeEventListener('resize', onResize)
  }, [])

  return size
}`}</code>
                  </pre>
                </div>
              }
            />
          </div>
        </Slide>

        {/* ================================================================
            Slide 11: usePresentation hook — ProgressBar inside a slide
        ================================================================ */}
        <Slide id="progress-bar">
          <div style={{ ...slideStyle, position: 'relative' }}>
            <h2 style={h2Style}>usePresentation Hook</h2>
            <Fragment>
              <p style={bulletStyle}>
                Access the entire presentation state from any component via{' '}
                <code style={accentText}>usePresentation()</code>.
              </p>
            </Fragment>
            <Fragment>
              <p style={bulletStyle}>
                Read <code style={accentText}>slideIndex</code>,{' '}
                <code style={accentText}>totalSlides</code>, and{' '}
                <code style={accentText}>mode</code> to build custom UI like
                progress bars, slide counters, or navigation overlays.
              </p>
            </Fragment>
            <Fragment>
              <div
                style={{
                  marginTop: '1.5rem',
                  padding: '1.5rem',
                  background: 'var(--rs-code-bg)',
                  borderRadius: 'var(--rs-radius)',
                }}
              >
                <p style={{ margin: '0 0 1rem', fontSize: '1.1rem', color: 'var(--rs-muted)' }}>
                  Live progress bar rendered below — driven by usePresentation():
                </p>
                <ProgressBar />
              </div>
            </Fragment>
            <StepIndicator />
          </div>
        </Slide>

        {/* ================================================================
            Slide 12: MotionFragment animations — fadeIn, slideUp, scaleIn
        ================================================================ */}
        <Slide id="motion">
          <div style={slideStyle}>
            <h2 style={h2Style}>Animation Presets</h2>
            <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem' }}>
              <MotionFragment animation={fadeIn}>
                <div
                  style={{
                    flex: 1,
                    padding: '2rem',
                    background: 'var(--rs-code-bg)',
                    borderRadius: 'var(--rs-radius)',
                    textAlign: 'center',
                  }}
                >
                  <h3 style={{ ...h3Style, color: 'var(--rs-accent)' }}>fadeIn</h3>
                  <p style={{ margin: 0 }}>
                    Elements appear smoothly with an opacity transition —
                    the most subtle reveal.
                  </p>
                </div>
              </MotionFragment>

              <MotionFragment animation={slideUp}>
                <div
                  style={{
                    flex: 1,
                    padding: '2rem',
                    background: 'var(--rs-code-bg)',
                    borderRadius: 'var(--rs-radius)',
                    textAlign: 'center',
                  }}
                >
                  <h3 style={{ ...h3Style, color: 'var(--rs-accent)' }}>slideUp</h3>
                  <p style={{ margin: 0 }}>
                    Content slides upward with a spring physics transition
                    for a natural feel.
                  </p>
                </div>
              </MotionFragment>

              <MotionFragment animation={scaleIn}>
                <div
                  style={{
                    flex: 1,
                    padding: '2rem',
                    background: 'var(--rs-code-bg)',
                    borderRadius: 'var(--rs-radius)',
                    textAlign: 'center',
                  }}
                >
                  <h3 style={{ ...h3Style, color: 'var(--rs-accent)' }}>scaleIn</h3>
                  <p style={{ margin: 0 }}>
                    Elements grow from 80% scale with a snappy spring
                    for emphasis.
                  </p>
                </div>
              </MotionFragment>
            </div>
          </div>
        </Slide>

        {/* ================================================================
            Slide 13: Thank You / End slide
        ================================================================ */}
        <Slide id="thank-you">
          <div
            style={{
              ...slideStyle,
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <h1 style={{ ...headingStyle, fontSize: '4rem', marginBottom: '2rem' }}>
              Thank You
            </h1>
            <Fragment>
              <p style={{ ...mutedText, fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                github.com/example/react-slides
              </p>
            </Fragment>
            <Fragment>
              <p style={{ ...mutedText, fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                @modernreactdev
              </p>
            </Fragment>
            <Fragment>
              <p
                style={{
                  marginTop: '2rem',
                  padding: '1rem 2rem',
                  background: 'var(--rs-highlight-bg)',
                  borderRadius: 'var(--rs-radius)',
                  color: 'var(--rs-accent)',
                  fontFamily: 'var(--rs-font-code)',
                  fontSize: '1.25rem',
                }}
              >
                npx create-react-slides my-talk
              </p>
            </Fragment>
          </div>
        </Slide>
      </PresentationViewer>
    </ThemeProvider>
  )
}
