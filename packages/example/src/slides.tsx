import {
  Slide,
  Fragment,
  CodeStepper,
  DiagramStepper,
  DiagramRegion,
  usePresentation,
  useSlide,
} from '@react-slides/core'
import { ThemeProvider, dark } from '@react-slides/themes'
import { useShikiHighlighter } from '@react-slides/plugin-shiki'
import { MermaidAdapter } from '@react-slides/plugin-mermaid'
import { MotionFragment, fadeIn, slideUp, scaleIn, regionFadeIn } from '@react-slides/plugin-motion'

function SlideCounter() {
  const { slideIndex, totalSlides } = usePresentation()
  const { stepIndex, totalSteps } = useSlide()
  return (
    <p>
      Slide {slideIndex + 1}/{totalSlides}
      {totalSteps > 0 && ` — step ${stepIndex}/${totalSteps}`}
    </p>
  )
}

export default function DemoPresentation() {
  const Highlighter = useShikiHighlighter()

  return (
    <ThemeProvider theme={dark}>
      <>
        <Slide notes="Welcome everyone. Introduce the project and its goals.">
          <h1>react-slides</h1>
          <Fragment><p>A React meta-framework for presentations</p></Fragment>
        </Slide>

        <Slide notes="Explain fragment auto-inference — render order determines step order.">
          <h2>Fragments</h2>
          <p>Content reveals step-by-step. No step prop needed — order is inferred.</p>
          <Fragment><p>First point appears</p></Fragment>
          <Fragment><p>Second point appears</p></Fragment>
          <Fragment><p>Third point appears</p></Fragment>
        </Slide>

        <Slide notes="Show how exit prop makes fragments disappear. Useful for replace-in-place effects.">
          <h2>Explicit Steps &amp; Exit</h2>
          <Fragment step={1} exit={3}><p>Visible on steps 1–2, then disappears</p></Fragment>
          <Fragment step={2} exit={3}><p>Visible on step 2, then disappears</p></Fragment>
          <Fragment step={3}><p>Replaces both above at step 3</p></Fragment>
        </Slide>

        <Slide>
          <h2>CodeStepper</h2>
          <p>Progressive code reveal with syntax highlighting via Shiki.</p>
          <CodeStepper
            language="tsx"
            highlighter={Highlighter}
            steps={[
              { lines: [1, 3] as [number, number], highlight: [1] },
              { lines: [1, 6] as [number, number], highlight: [4, 5, 6] },
              { lines: [1, 10] as [number, number], highlight: [8, 9, 10] },
              { lines: [8, 15] as [number, number], highlight: [10, 11, 12] },
            ]}
          >{`import { useState } from 'react'

function Counter() {
  const [count, setCount] = useState(0)
  const increment = () => setCount(c => c + 1)
  const decrement = () => setCount(c => c - 1)

  return (
    <div>
      <button onClick={decrement}>-</button>
      <span>{count}</span>
      <button onClick={increment}>+</button>
    </div>
  )
}`}</CodeStepper>
        </Slide>

        <Slide>
          <h2>DiagramStepper</h2>
          <p>SVG diagrams with progressive region reveal.</p>
          <DiagramStepper
            animation={regionFadeIn}
            steps={[
              { show: ['client'] },
              { show: ['api', 'arrow1'] },
              { show: ['db', 'arrow2'], highlight: ['db'] },
            ]}
          >
            <svg viewBox="0 0 600 100" width="600">
              <DiagramRegion id="client">
                <rect x="10" y="25" width="120" height="50" rx="8" fill="#333" stroke="#38bdf8" strokeWidth="2" />
                <text x="70" y="55" textAnchor="middle" fill="#f5f5f5" fontSize="14">Client</text>
              </DiagramRegion>
              <DiagramRegion id="arrow1">
                <line x1="130" y1="50" x2="230" y2="50" stroke="#888" strokeWidth="2" />
              </DiagramRegion>
              <DiagramRegion id="api">
                <rect x="230" y="25" width="120" height="50" rx="8" fill="#333" stroke="#38bdf8" strokeWidth="2" />
                <text x="290" y="55" textAnchor="middle" fill="#f5f5f5" fontSize="14">API</text>
              </DiagramRegion>
              <DiagramRegion id="arrow2">
                <line x1="350" y1="50" x2="450" y2="50" stroke="#888" strokeWidth="2" />
              </DiagramRegion>
              <DiagramRegion id="db">
                <rect x="450" y="25" width="120" height="50" rx="8" fill="#333" stroke="#38bdf8" strokeWidth="2" />
                <text x="510" y="55" textAnchor="middle" fill="#f5f5f5" fontSize="14">Database</text>
              </DiagramRegion>
            </svg>
          </DiagramStepper>
        </Slide>

        <Slide>
          <h2>MermaidAdapter</h2>
          <p>Mermaid diagrams with progressive region reveal.</p>
          <DiagramStepper
            animation={regionFadeIn}
            steps={[
              { show: ['comp'] },
              { show: ['hook', 'edge1'] },
              { show: ['dom', 'edge2'], highlight: ['dom'] },
            ]}
          >
            <MermaidAdapter
              chart={`graph LR
  A[Component] -->|calls| B[Hook]
  B -->|updates| C[DOM]`}
              regionMap={{
                A: 'comp',
                B: 'hook',
                C: 'dom',
                'A-B': 'edge1',
                'B-C': 'edge2',
              }}
              config={{ theme: 'dark' }}
            />
          </DiagramStepper>
        </Slide>

        <Slide>
          <h2>Static Mermaid chart</h2>
          <p>Outside a DiagramStepper, MermaidAdapter renders the whole chart.</p>
          <MermaidAdapter
            chart={`sequenceDiagram
  Speaker->>Deck: next()
  Deck-->>Audience: reveal step`}
            config={{ theme: 'dark' }}
          />
        </Slide>

        <Slide>
          <h2>MotionFragment</h2>
          <p>Framer Motion presets for animated reveals.</p>
          <MotionFragment animation={fadeIn}><p>fadeIn</p></MotionFragment>
          <MotionFragment animation={slideUp}><p>slideUp</p></MotionFragment>
          <MotionFragment animation={scaleIn}><p>scaleIn</p></MotionFragment>
        </Slide>

        <Slide>
          <h2>Hooks</h2>
          <p>usePresentation() and useSlide() expose full state to any component.</p>
          <Fragment><SlideCounter /></Fragment>
          <Fragment><p>Build custom progress bars, navigation, overlays — anything.</p></Fragment>
        </Slide>

        <Slide>
          <h2>Themes</h2>
          <Fragment><p>CSS variable system — --rs-bg, --rs-fg, --rs-accent, ...</p></Fragment>
          <Fragment><p>Built-in: minimal, dark, light, corporate, hacker</p></Fragment>
          <Fragment><p>Compose with spread: {'{ ...dark, variables: { ...dark.variables, "--rs-accent": "#ff0" } }'}</p></Fragment>
        </Slide>

        <Slide>
          <h2>Package Architecture</h2>
          <Fragment><p>@react-slides/core — state machine, contexts, components, hooks</p></Fragment>
          <Fragment><p>@react-slides/viewer — viewport scaling, controls, speaker view</p></Fragment>
          <Fragment><p>@react-slides/cli — Vite dev server, build, export</p></Fragment>
          <Fragment><p>@react-slides/themes — CSS variable themes</p></Fragment>
          <Fragment><p>Plugins: plugin-shiki, plugin-mermaid, plugin-motion</p></Fragment>
        </Slide>

        <Slide>
          <h1>react-slides</h1>
          <Fragment><p>pnpm add @react-slides/core @react-slides/viewer</p></Fragment>
        </Slide>
      </>
    </ThemeProvider>
  )
}
