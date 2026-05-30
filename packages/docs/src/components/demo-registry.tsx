import type { ReactNode } from 'react'
import {
  Fragment, CodeStepper, DiagramStepper, DiagramRegion,
  type CodeStepperProps,
} from '@react-slides/core'
import {
  CenteredLayout, TwoColumnLayout, TitleLayout,
} from '@react-slides/components'
import {
  MotionFragment, fadeIn, slideUp, slideLeft, scaleIn, blur, regionFadeIn,
} from '@react-slides/plugin-motion'
import { useShikiHighlighter } from '@react-slides/plugin-shiki'
import { MermaidAdapter } from '@react-slides/plugin-mermaid'
import { dark, light, minimal, hacker, corporate } from '@react-slides/themes'
import type { Theme } from '@react-slides/themes'

export interface DemoEntry {
  /** Slide content rendered inside an embedded `<Slide>`. */
  render: () => ReactNode
  /** Theme override; defaults to `dark`. */
  theme?: Theme
  /** Number of steps the slide expects. */
  steps?: number
}

const fg = { color: 'var(--rs-fg)' }

function CodeStepperWithShiki(props: Omit<CodeStepperProps, 'highlighter'>) {
  const Highlighter = useShikiHighlighter()
  return <CodeStepper {...props} highlighter={Highlighter} />
}

export const DEMOS: Record<string, DemoEntry> = {
  // ---------- Guide ----------
  'getting-started-hello': {
    steps: 2,
    render: () => (
      <TitleLayout
        subtitle={<p style={fg}>The developer-first presentation framework</p>}
        footer={<p style={fg}>v0.1.0</p>}
      >
        <h1 style={fg}>Welcome to React Slides</h1>
        <Fragment>
          <p style={fg}>Built with React, Vite, and ❤️</p>
        </Fragment>
      </TitleLayout>
    ),
  },

  'fragments-auto': {
    steps: 3,
    render: () => (
      <>
        <h2 style={fg}>Auto-inferred steps</h2>
        <Fragment><p style={fg}>First</p></Fragment>
        <Fragment><p style={fg}>Second</p></Fragment>
        <Fragment><p style={fg}>Third</p></Fragment>
      </>
    ),
  },

  // ---------- Layouts ----------
  'layout-two-column': {
    render: () => (
      <TwoColumnLayout
        left={<h2 style={fg}>Left column</h2>}
        right={<p style={fg}>Right column with longer text content.</p>}
        ratio="2fr 3fr"
      />
    ),
  },

  'layout-centered': {
    render: () => (
      <CenteredLayout gap="2rem">
        <h1 style={fg}>Centered</h1>
        <p style={fg}>Vertically + horizontally.</p>
      </CenteredLayout>
    ),
  },

  'layout-title': {
    render: () => (
      <TitleLayout
        subtitle={<>A React meta-framework for presentations</>}
        footer={<>2026</>}
      >
        <h1 style={fg}>react-slides</h1>
      </TitleLayout>
    ),
  },

  // ---------- Code stepper ----------
  'code-stepper-basic': {
    steps: 2,
    render: () => (
      <CodeStepperWithShiki
        language="ts"
        steps={[
          { lines: [1, 2] },
          { lines: [1, 5], highlight: [3, 4, 5] },
        ]}
      >{`const a = 1
const b = 2
function add() {
  return a + b
}`}</CodeStepperWithShiki>
    ),
  },

  'code-stepper-counter': {
    steps: 3,
    render: () => (
      <CodeStepperWithShiki
        language="tsx"
        steps={[
          { lines: [1, 3], highlight: [1] },
          { lines: [1, 6], highlight: [4, 5, 6] },
          { lines: [1, 14], highlight: [9, 10, 11, 12, 13] },
        ]}
      >{`import { useState } from 'react'

function Counter() {
  const [count, setCount] = useState(0)
  const inc = () => setCount(c => c + 1)
  const dec = () => setCount(c => c - 1)

  return (
    <div>
      <button onClick={dec}>-</button>
      <span>{count}</span>
      <button onClick={inc}>+</button>
    </div>
  )
}`}</CodeStepperWithShiki>
    ),
  },

  'code-stepper-shiki': {
    steps: 1,
    render: () => (
      <CodeStepperWithShiki
        language="ts"
        steps={[{ lines: [1, 5] }]}
      >{`function greet(name: string) {
  return 'Hello, ' + name
}

console.log(greet('world'))`}</CodeStepperWithShiki>
    ),
  },

  // ---------- Diagram stepper ----------
  'diagram-stepper-arch': {
    steps: 3,
    render: () => (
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
    ),
  },

  'diagram-stepper-simple': {
    steps: 3,
    render: () => (
      <DiagramStepper
        steps={[
          { show: ['client'] },
          { show: ['api'] },
          { show: ['db'], highlight: ['db'] },
        ]}
      >
        <svg viewBox="0 0 600 100" width="600">
          <DiagramRegion id="client">
            <rect x="10" y="25" width="120" height="50" rx="8" fill="#333" stroke="#38bdf8" strokeWidth="2" />
            <text x="70" y="55" textAnchor="middle" fill="#f5f5f5" fontSize="14">Client</text>
          </DiagramRegion>
          <DiagramRegion id="api">
            <rect x="230" y="25" width="120" height="50" rx="8" fill="#333" stroke="#38bdf8" strokeWidth="2" />
            <text x="290" y="55" textAnchor="middle" fill="#f5f5f5" fontSize="14">API</text>
          </DiagramRegion>
          <DiagramRegion id="db">
            <rect x="450" y="25" width="120" height="50" rx="8" fill="#333" stroke="#38bdf8" strokeWidth="2" />
            <text x="510" y="55" textAnchor="middle" fill="#f5f5f5" fontSize="14">Database</text>
          </DiagramRegion>
        </svg>
      </DiagramStepper>
    ),
  },

  // ---------- Mermaid ----------
  'mermaid-flow': {
    steps: 3,
    render: () => (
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
    ),
  },

  // ---------- Motion ----------
  'motion-fragments': {
    steps: 3,
    render: () => (
      <>
        <MotionFragment animation={fadeIn}><p style={fg}>fadeIn</p></MotionFragment>
        <MotionFragment animation={slideUp}><p style={fg}>slideUp</p></MotionFragment>
        <MotionFragment animation={scaleIn}><p style={fg}>scaleIn</p></MotionFragment>
      </>
    ),
  },

  'motion-presets': {
    steps: 5,
    render: () => (
      <>
        <MotionFragment animation={fadeIn}><p style={fg}>fadeIn</p></MotionFragment>
        <MotionFragment animation={slideUp}><p style={fg}>slideUp</p></MotionFragment>
        <MotionFragment animation={slideLeft}><p style={fg}>slideLeft</p></MotionFragment>
        <MotionFragment animation={scaleIn}><p style={fg}>scaleIn</p></MotionFragment>
        <MotionFragment animation={blur}><p style={fg}>blur</p></MotionFragment>
      </>
    ),
  },

  'writing-motion': {
    steps: 3,
    render: () => (
      <>
        <h2 style={fg}>Animations</h2>
        <MotionFragment animation={fadeIn}><p style={fg}>fadeIn</p></MotionFragment>
        <MotionFragment animation={slideUp}><p style={fg}>slideUp</p></MotionFragment>
      </>
    ),
  },

  // ---------- Themes ----------
  'theme-dark': {
    theme: dark,
    render: () => (
      <>
        <h1 style={fg}>Dark theme</h1>
        <p style={fg}>Background, foreground, accent — all CSS variables.</p>
      </>
    ),
  },

  'theme-minimal': {
    theme: minimal,
    render: () => (
      <>
        <h1 style={fg}>Minimal theme</h1>
        <p style={fg}>Clean, white, blue accent.</p>
      </>
    ),
  },

  'theme-light': {
    theme: light,
    render: () => (
      <>
        <h1 style={fg}>Light theme</h1>
        <Fragment><p style={fg}>Pale neutrals</p></Fragment>
      </>
    ),
  },

  'theme-hacker': {
    theme: hacker,
    render: () => (
      <>
        <h1 style={fg}>Terminal vibes</h1>
        <Fragment><p style={fg}>Green on black</p></Fragment>
      </>
    ),
  },

  'theme-corporate': {
    theme: corporate,
    render: () => (
      <>
        <h1 style={fg}>Corporate</h1>
        <p style={fg}>Restrained palette.</p>
      </>
    ),
  },

  // ---------- Core API ----------
  'core-slide-notes': {
    steps: 1,
    render: () => (
      <>
        <h1 style={fg}>Migration plan</h1>
      </>
    ),
  },

  'core-fragment-explicit': {
    steps: 3,
    render: () => (
      <>
        <Fragment><p style={fg}>First (step 1)</p></Fragment>
        <Fragment><p style={fg}>Second (step 2)</p></Fragment>
        <Fragment step={2}><p style={fg}>Also step 2</p></Fragment>
        <Fragment><p style={fg}>Third (step 3)</p></Fragment>
      </>
    ),
  },
}
