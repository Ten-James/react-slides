import { Fragment as Group, lazy, Suspense, type ReactNode } from 'react'
import { Fragment, CodeStepper, DiagramStepper, DiagramRegion, type CodeStepperProps } from '@react-slides/core'
import { CenteredLayout, TwoColumnLayout, TitleLayout } from '@react-slides/components'
import { MotionFragment, fadeIn, slideUp, slideLeft, scaleIn, blur, regionFadeIn } from '@react-slides/plugin-motion'
import { useShikiHighlighter } from '@react-slides/plugin-shiki'
import { dark, light, minimal, hacker, corporate, defineTheme } from '@react-slides/themes'
import type { Theme } from '@react-slides/themes'
import type { LayoutProps } from '@react-slides/core'
import type { ComponentType } from 'react'
import { slidesExample } from './slidesExample'

export interface DemoEntry {
  /** Slide content rendered inside an embedded `<Slide>`. */
  render: () => ReactNode
  /** Source shown in the Code tab. Keep it in sync with `render`. */
  code: string
  /** Theme override; defaults to `dark`. */
  theme?: Theme
  /** Layout passed to the embedded `<Slide layout>`. */
  layout?: ComponentType<LayoutProps>
  /** Explicit step count. Omit to let the slide infer it. */
  steps?: number
  /** The demo is a full-slide layout that brings its own padding; sets the text alignment. */
  bleed?: 'center' | 'start'
}

// Mermaid is large; only pages that show the Mermaid demo download it.
const MermaidAdapter = lazy(() =>
  import('@react-slides/plugin-mermaid').then((m) => ({ default: m.MermaidAdapter })),
)

function ShikiStepper(props: Omit<CodeStepperProps, 'highlighter'>) {
  const Highlighter = useShikiHighlighter()
  return <CodeStepper {...props} highlighter={Highlighter} />
}

const IMPORT = {
  core: (...names: string[]) => `import { ${names.join(', ')} } from '@react-slides/core'`,
  components: (...names: string[]) => `import { ${names.join(', ')} } from '@react-slides/components'`,
  motion: (...names: string[]) => `import { ${names.join(', ')} } from '@react-slides/plugin-motion'`,
  themes: (...names: string[]) => `import { ${names.join(', ')} } from '@react-slides/themes'`,
  shiki: `import { useShikiHighlighter } from '@react-slides/plugin-shiki'`,
}
const lines = (...l: string[]) => l.join('\n')

// ---------- Diagram (shared by the two DiagramStepper demos) ----------

const NODES = [
  { id: 'client', x: 0, label: 'Client' },
  { id: 'api', x: 460, label: 'API' },
  { id: 'db', x: 920, label: 'Database' },
] as const

const ARROWS = [
  { id: 'arrow1', x: 296 },
  { id: 'arrow2', x: 756 },
] as const

const arrowPath = (x: number) => `M${String(x)} 120 H${String(x + 140)} M${String(x + 128)} 106 L${String(x + 144)} 120 L${String(x + 128)} 134`

function Node({ x, label }: { x: number; label: string }) {
  return (
    <>
      <rect x={x} y="60" width="280" height="120" rx="28" fill="var(--rs-code-bg)" stroke="var(--rs-border)" strokeWidth="3" />
      <text x={x + 140} y="133" textAnchor="middle" fill="var(--rs-fg)" fontSize="40">
        {label}
      </text>
    </>
  )
}

function Arrow({ x }: { x: number }) {
  return (
    <path d={arrowPath(x)} stroke="var(--rs-muted)" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  )
}

const nodeCode = (n: (typeof NODES)[number], indent: string) =>
  lines(
    `${indent}<rect x="${String(n.x)}" y="60" width="280" height="120" rx="28" fill="var(--rs-code-bg)" stroke="var(--rs-border)" strokeWidth="3" />`,
    `${indent}<text x="${String(n.x + 140)}" y="133" textAnchor="middle" fill="var(--rs-fg)" fontSize="40">${n.label}</text>`,
  )
const arrowCode = (x: number, indent: string) =>
  `${indent}<path d="${arrowPath(x)}" stroke="var(--rs-muted)" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />`

// ---------- Code samples ----------

const GREET = `function greet(name: string) {
  const greeting = 'Hello, ' + name
  console.log(greeting)
  return greeting
}`

const COUNTER = `import { useState } from 'react'

function Counter() {
  const [count, setCount] = useState(0)
  const inc = () => setCount((c) => c + 1)
  const dec = () => setCount((c) => c - 1)

  return (
    <div>
      <button onClick={dec}>-</button>
      <span>{count}</span>
      <button onClick={inc}>+</button>
    </div>
  )
}`

const PICK = `type Mode = 'dark' | 'light'

export function background(mode: Mode) {
  return mode === 'dark' ? '#111216' : '#f7f7f4'
}`

const escapeTemplate = (code: string) => code.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')

/** A CodeStepper demo module: the code string, then the stepper. */
function stepperCode(source: string, language: string, steps: string, heading: string) {
  return slidesExample(
    lines(IMPORT.core('Slide', 'CodeStepper'), IMPORT.shiki),
    lines(
      '<Slide>',
      `  <h2>${heading}</h2>`,
      '  <CodeStepper',
      `    language="${language}"`,
      '    highlighter={Highlighter}',
      `    steps={${steps}}`,
      '  >',
      '    {code}',
      '  </CodeStepper>',
      '</Slide>',
    ),
    lines('const Highlighter = useShikiHighlighter()', `const code = \`${escapeTemplate(source)}\``),
  )
}

/** A themed demo: h1, a sentence, and one fragment that shows off the accent. */
function themeDemo(theme: Theme, title: string, line: string) {
  return {
    theme,
    render: () => (
      <>
        <h1>{title}</h1>
        <p>{line}</p>
        <Fragment>
          <p>
            <strong>Accent</strong> marks emphasis, list markers and <code>code</code>.
          </p>
        </Fragment>
      </>
    ),
    code: slidesExample(
      lines(IMPORT.core('Slide', 'Fragment'), IMPORT.themes('ThemeProvider', theme.name)),
      lines(
        `<ThemeProvider theme={${theme.name}}>`,
        '  <Slide>',
        `    <h1>${title}</h1>`,
        `    <p>${line}</p>`,
        '    <Fragment>',
        '      <p>',
        '        <strong>Accent</strong> marks emphasis, list markers and <code>code</code>.',
        '      </p>',
        '    </Fragment>',
        '  </Slide>',
        '</ThemeProvider>',
      ),
    ),
  } satisfies DemoEntry
}

const orangeAccent = defineTheme({
  ...dark,
  name: 'dark-orange',
  variables: { ...dark.variables, '--rs-accent': '#ff5722' },
})

const ocean = defineTheme({
  ...dark,
  name: 'ocean',
  variables: {
    ...dark.variables,
    '--rs-bg': '#04263b',
    '--rs-fg': '#e3f4ff',
    '--rs-accent': '#4fd1c5',
    '--rs-muted': '#8fb3c9',
    '--rs-code-bg': '#06324d',
    '--rs-border': '#0f4566',
  },
})

/** Module source for a theme defined above `slides`. */
function themedModule(themeDecl: string, themeName: string, body: string) {
  return lines(
    IMPORT.core('Slide', 'Fragment'),
    IMPORT.themes('dark', 'defineTheme', 'ThemeProvider'),
    '',
    themeDecl,
    '',
    'const slides = () => {',
    '  return (',
    `    <ThemeProvider theme={${themeName}}>`,
    '      <>',
    ...body.split('\n').map((l) => `        ${l}`),
    '      </>',
    '    </ThemeProvider>',
    '  )',
    '}',
    '',
    'export default slides',
  )
}

export const DEMOS: Record<string, DemoEntry> = {
  // ---------- Guide ----------
  'getting-started-hello': {
    bleed: 'center',
    render: () => (
      <TitleLayout
        subtitle={<p>The developer-first presentation framework</p>}
        footer={<p>v0.1.0</p>}
      >
        <h1>Welcome to React Slides</h1>
        <Fragment>
          <p>Built with React, Vite, and ❤️</p>
        </Fragment>
      </TitleLayout>
    ),
    code: slidesExample(
      lines(IMPORT.core('Slide', 'Fragment'), IMPORT.components('TitleLayout')),
      lines(
        '<Slide>',
        '  <TitleLayout',
        '    subtitle={<p>The developer-first presentation framework</p>}',
        '    footer={<p>v0.1.0</p>}',
        '  >',
        '    <h1>Welcome to React Slides</h1>',
        '    <Fragment>',
        '      <p>Built with React, Vite, and ❤️</p>',
        '    </Fragment>',
        '  </TitleLayout>',
        '</Slide>',
      ),
    ),
  },

  'basic-talk': {
    render: () => (
      <>
        <h1>My first talk</h1>
        <Fragment>
          <p>This line appears on the next step.</p>
        </Fragment>
      </>
    ),
    code: slidesExample(
      lines(IMPORT.core('Slide', 'Fragment'), IMPORT.themes('ThemeProvider', 'dark')),
      lines(
        '<ThemeProvider theme={dark}>',
        '  <Slide>',
        '    <h1>My first talk</h1>',
        '    <Fragment>',
        '      <p>This line appears on the next step.</p>',
        '    </Fragment>',
        '  </Slide>',
        '</ThemeProvider>',
      ),
    ),
  },

  'fragments-auto': {
    render: () => (
      <>
        <h2>Auto-inferred steps</h2>
        <ul>
          <Fragment as="li">Render order sets the step</Fragment>
          <Fragment as="li">No step prop needed</Fragment>
          <Fragment as="li">Add one and the count updates</Fragment>
        </ul>
      </>
    ),
    code: slidesExample(
      IMPORT.core('Slide', 'Fragment'),
      lines(
        '<Slide>',
        '  <h2>Auto-inferred steps</h2>',
        '  <ul>',
        '    <Fragment as="li">Render order sets the step</Fragment>',
        '    <Fragment as="li">No step prop needed</Fragment>',
        '    <Fragment as="li">Add one and the count updates</Fragment>',
        '  </ul>',
        '</Slide>',
      ),
    ),
  },

  // ---------- Layouts ----------
  'layout-two-column': {
    bleed: 'start',
    render: () => (
      <TwoColumnLayout
        left={<h2>Two columns</h2>}
        right={<p>Both cells share one background. The ratio gives the right side twice the room.</p>}
        ratio="1fr 2fr"
      />
    ),
    code: slidesExample(
      lines(IMPORT.core('Slide'), IMPORT.components('TwoColumnLayout')),
      lines(
        '<Slide>',
        '  <TwoColumnLayout',
        '    left={<h2>Two columns</h2>}',
        '    right={<p>Both cells share one background. The ratio gives the right side twice the room.</p>}',
        '    ratio="1fr 2fr"',
        '  />',
        '</Slide>',
      ),
    ),
  },

  'layout-centered': {
    bleed: 'center',
    layout: CenteredLayout,
    render: () => (
      <>
        <h1>Centered</h1>
        <p>Vertically and horizontally.</p>
      </>
    ),
    code: slidesExample(
      lines(IMPORT.core('Slide'), IMPORT.components('CenteredLayout')),
      lines('<Slide layout={CenteredLayout}>', '  <h1>Centered</h1>', '  <p>Vertically and horizontally.</p>', '</Slide>'),
    ),
  },

  'layout-title': {
    bleed: 'center',
    render: () => (
      <TitleLayout subtitle="A React meta-framework for presentations" footer="2026">
        <h1>react-slides</h1>
      </TitleLayout>
    ),
    code: slidesExample(
      lines(IMPORT.core('Slide'), IMPORT.components('TitleLayout')),
      lines(
        '<Slide>',
        '  <TitleLayout',
        '    subtitle="A React meta-framework for presentations"',
        '    footer="2026"',
        '  >',
        '    <h1>react-slides</h1>',
        '  </TitleLayout>',
        '</Slide>',
      ),
    ),
  },

  // ---------- Code stepper ----------
  'code-stepper-basic': {
    render: () => (
      <>
        <h2>Reveal, then highlight</h2>
        <ShikiStepper language="ts" steps={[{ lines: [1, 2] }, { lines: [1, 5], highlight: [3, 4] }]}>
          {GREET}
        </ShikiStepper>
      </>
    ),
    code: stepperCode(GREET, 'ts', `[\n      { lines: [1, 2] },\n      { lines: [1, 5], highlight: [3, 4] },\n    ]`, 'Reveal, then highlight'),
  },

  'code-stepper-counter': {
    render: () => (
      <>
        <h2>A counter, step by step</h2>
        <ShikiStepper
          language="tsx"
          steps={[
            { lines: [1, 3], highlight: [1] },
            { lines: [1, 6], highlight: [4, 5, 6] },
            { lines: [1, 15], highlight: [9, 10, 11, 12, 13] },
          ]}
        >
          {COUNTER}
        </ShikiStepper>
      </>
    ),
    code: stepperCode(
      COUNTER,
      'tsx',
      `[\n      { lines: [1, 3], highlight: [1] },\n      { lines: [1, 6], highlight: [4, 5, 6] },\n      { lines: [1, 15], highlight: [9, 10, 11, 12, 13] },\n    ]`,
      'A counter, step by step',
    ),
  },

  'code-stepper-shiki': {
    render: () => (
      <>
        <h2>Highlighted by Shiki</h2>
        <ShikiStepper language="ts" steps={[{ highlight: [4] }]}>
          {PICK}
        </ShikiStepper>
      </>
    ),
    code: stepperCode(PICK, 'ts', '[{ highlight: [4] }]', 'Highlighted by Shiki'),
  },

  // ---------- Diagram stepper ----------
  'diagram-stepper-arch': {
    render: () => (
      <>
        <h2>Request path</h2>
        <DiagramStepper
          animation={regionFadeIn}
          steps={[{ show: ['client'] }, { show: ['api', 'arrow1'] }, { show: ['db', 'arrow2'], highlight: ['db'] }]}
        >
          <svg viewBox="0 0 1200 240" width="1200">
            {NODES.map((n, i) => (
              <Group key={n.id}>
                <DiagramRegion id={n.id}>
                  <Node x={n.x} label={n.label} />
                </DiagramRegion>
                {ARROWS[i] && (
                  <DiagramRegion id={ARROWS[i].id}>
                    <Arrow x={ARROWS[i].x} />
                  </DiagramRegion>
                )}
              </Group>
            ))}
          </svg>
        </DiagramStepper>
      </>
    ),
    code: slidesExample(
      lines(IMPORT.core('Slide', 'DiagramStepper', 'DiagramRegion'), IMPORT.motion('regionFadeIn')),
      lines(
        '<Slide>',
        '  <h2>Request path</h2>',
        '  <DiagramStepper',
        '    animation={regionFadeIn}',
        '    steps={[',
        "      { show: ['client'] },",
        "      { show: ['api', 'arrow1'] },",
        "      { show: ['db', 'arrow2'], highlight: ['db'] },",
        '    ]}',
        '  >',
        '    <svg viewBox="0 0 1200 240" width="1200">',
        ...NODES.flatMap((n, i) => [
          `      <DiagramRegion id="${n.id}">`,
          nodeCode(n, '        '),
          '      </DiagramRegion>',
          ...(ARROWS[i]
            ? [`      <DiagramRegion id="${ARROWS[i].id}">`, arrowCode(ARROWS[i].x, '        '), '      </DiagramRegion>']
            : []),
        ]),
        '    </svg>',
        '  </DiagramStepper>',
        '</Slide>',
      ),
    ),
  },

  'diagram-stepper-simple': {
    render: () => (
      <>
        <h2>Show, then highlight</h2>
        <DiagramStepper steps={[{ show: ['client'] }, { show: ['api'] }, { show: ['db'], highlight: ['db'] }]}>
          <svg viewBox="0 0 1200 240" width="1200">
            {ARROWS.map((a) => (
              <Arrow key={a.id} x={a.x} />
            ))}
            {NODES.map((n) => (
              <DiagramRegion key={n.id} id={n.id}>
                <Node x={n.x} label={n.label} />
              </DiagramRegion>
            ))}
          </svg>
        </DiagramStepper>
      </>
    ),
    code: slidesExample(
      IMPORT.core('Slide', 'DiagramStepper', 'DiagramRegion'),
      lines(
        '<Slide>',
        '  <h2>Show, then highlight</h2>',
        '  <DiagramStepper',
        '    steps={[',
        "      { show: ['client'] },",
        "      { show: ['api'] },",
        "      { show: ['db'], highlight: ['db'] },",
        '    ]}',
        '  >',
        '    <svg viewBox="0 0 1200 240" width="1200">',
        ...ARROWS.map((a) => arrowCode(a.x, '      ')),
        ...NODES.flatMap((n) => [`      <DiagramRegion id="${n.id}">`, nodeCode(n, '        '), '      </DiagramRegion>']),
        '    </svg>',
        '  </DiagramStepper>',
        '</Slide>',
      ),
    ),
  },

  // ---------- Mermaid ----------
  'mermaid-flow': {
    render: () => (
      <>
        <h2>From component to DOM</h2>
        <DiagramStepper
          animation={regionFadeIn}
          steps={[{ show: ['comp'] }, { show: ['hook', 'edge1'] }, { show: ['dom', 'edge2'], highlight: ['dom'] }]}
        >
          <Suspense fallback={null}>
            <MermaidAdapter
              chart={`graph LR
  A[Component] -->|calls| B[Hook]
  B -->|updates| C[DOM]`}
              regionMap={{ A: 'comp', B: 'hook', C: 'dom', 'A-B': 'edge1', 'B-C': 'edge2' }}
              config={{ theme: 'dark', themeVariables: { fontSize: '28px' } }}
            />
          </Suspense>
        </DiagramStepper>
      </>
    ),
    code: slidesExample(
      lines(
        IMPORT.core('Slide', 'DiagramStepper'),
        "import { MermaidAdapter } from '@react-slides/plugin-mermaid'",
        IMPORT.motion('regionFadeIn'),
      ),
      lines(
        '<Slide>',
        '  <h2>From component to DOM</h2>',
        '  <DiagramStepper',
        '    animation={regionFadeIn}',
        '    steps={[',
        "      { show: ['comp'] },",
        "      { show: ['hook', 'edge1'] },",
        "      { show: ['dom', 'edge2'], highlight: ['dom'] },",
        '    ]}',
        '  >',
        '    <MermaidAdapter',
        '      chart={`graph LR',
        '  A[Component] -->|calls| B[Hook]',
        '  B -->|updates| C[DOM]`}',
        "      regionMap={{ A: 'comp', B: 'hook', C: 'dom', 'A-B': 'edge1', 'B-C': 'edge2' }}",
        "      config={{ theme: 'dark', themeVariables: { fontSize: '28px' } }}",
        '    />',
        '  </DiagramStepper>',
        '</Slide>',
      ),
    ),
  },

  // ---------- Motion ----------
  'motion-fragments': {
    render: () => (
      <>
        <h2>Motion fragments</h2>
        <MotionFragment animation={fadeIn}><p>fadeIn</p></MotionFragment>
        <MotionFragment animation={slideUp}><p>slideUp</p></MotionFragment>
        <MotionFragment animation={scaleIn}><p>scaleIn</p></MotionFragment>
      </>
    ),
    code: slidesExample(
      lines(IMPORT.core('Slide'), IMPORT.motion('MotionFragment', 'fadeIn', 'slideUp', 'scaleIn')),
      lines(
        '<Slide>',
        '  <h2>Motion fragments</h2>',
        '  <MotionFragment animation={fadeIn}><p>fadeIn</p></MotionFragment>',
        '  <MotionFragment animation={slideUp}><p>slideUp</p></MotionFragment>',
        '  <MotionFragment animation={scaleIn}><p>scaleIn</p></MotionFragment>',
        '</Slide>',
      ),
    ),
  },

  'motion-presets': {
    render: () => (
      <>
        <h2>Built-in presets</h2>
        <MotionFragment animation={fadeIn}><p>fadeIn</p></MotionFragment>
        <MotionFragment animation={slideUp}><p>slideUp</p></MotionFragment>
        <MotionFragment animation={slideLeft}><p>slideLeft</p></MotionFragment>
        <MotionFragment animation={scaleIn}><p>scaleIn</p></MotionFragment>
        <MotionFragment animation={blur}><p>blur</p></MotionFragment>
      </>
    ),
    code: slidesExample(
      lines(IMPORT.core('Slide'), IMPORT.motion('MotionFragment', 'fadeIn', 'slideUp', 'slideLeft', 'scaleIn', 'blur')),
      lines(
        '<Slide>',
        '  <h2>Built-in presets</h2>',
        '  <MotionFragment animation={fadeIn}><p>fadeIn</p></MotionFragment>',
        '  <MotionFragment animation={slideUp}><p>slideUp</p></MotionFragment>',
        '  <MotionFragment animation={slideLeft}><p>slideLeft</p></MotionFragment>',
        '  <MotionFragment animation={scaleIn}><p>scaleIn</p></MotionFragment>',
        '  <MotionFragment animation={blur}><p>blur</p></MotionFragment>',
        '</Slide>',
      ),
    ),
  },

  'writing-motion': {
    render: () => (
      <>
        <h2>Animations</h2>
        <MotionFragment animation={fadeIn}><p>Fades in</p></MotionFragment>
        <MotionFragment animation={slideUp}><p>Slides up</p></MotionFragment>
      </>
    ),
    code: slidesExample(
      lines(IMPORT.core('Slide'), IMPORT.motion('MotionFragment', 'fadeIn', 'slideUp')),
      lines(
        '<Slide>',
        '  <h2>Animations</h2>',
        '  <MotionFragment animation={fadeIn}><p>Fades in</p></MotionFragment>',
        '  <MotionFragment animation={slideUp}><p>Slides up</p></MotionFragment>',
        '</Slide>',
      ),
    ),
  },

  // ---------- Themes ----------
  'theme-dark': themeDemo(dark, 'Dark theme', 'Ink background, warm amber accent.'),
  'theme-light': themeDemo(light, 'Light theme', 'Soft paper with an emerald accent.'),
  'theme-minimal': themeDemo(minimal, 'Minimal theme', 'White, black, one electric blue.'),
  'theme-corporate': themeDemo(corporate, 'Corporate theme', 'Navy type in IBM Plex, built for the boardroom.'),
  'theme-hacker': themeDemo(hacker, 'Terminal vibes', 'Phosphor green on black.'),

  'theme-override': {
    theme: orangeAccent,
    render: () => (
      <>
        <h1>Orange accent</h1>
        <Fragment>
          <p>
            Everything else is still <strong>dark</strong>.
          </p>
        </Fragment>
      </>
    ),
    code: themedModule(
      lines(
        'const orangeAccent = defineTheme({',
        '  ...dark,',
        "  name: 'dark-orange',",
        "  variables: { ...dark.variables, '--rs-accent': '#ff5722' },",
        '})',
      ),
      'orangeAccent',
      lines(
        '<Slide>',
        '  <h1>Orange accent</h1>',
        '  <Fragment>',
        '    <p>',
        '      Everything else is still <strong>dark</strong>.',
        '    </p>',
        '  </Fragment>',
        '</Slide>',
      ),
    ),
  },

  'theme-custom': {
    theme: ocean,
    render: () => (
      <>
        <h1>Ocean</h1>
        <p>Six colors on top of the dark theme's fonts and scale.</p>
        <Fragment>
          <ul>
            <li>
              <code>--rs-bg</code> and <code>--rs-fg</code> set the mood
            </li>
            <li>
              <code>--rs-accent</code> carries the brand
            </li>
          </ul>
        </Fragment>
      </>
    ),
    code: themedModule(
      lines(
        'const ocean = defineTheme({',
        '  ...dark,',
        "  name: 'ocean',",
        '  variables: {',
        '    ...dark.variables,',
        "    '--rs-bg': '#04263b',",
        "    '--rs-fg': '#e3f4ff',",
        "    '--rs-accent': '#4fd1c5',",
        "    '--rs-muted': '#8fb3c9',",
        "    '--rs-code-bg': '#06324d',",
        "    '--rs-border': '#0f4566',",
        '  },',
        '})',
      ),
      'ocean',
      lines(
        '<Slide>',
        '  <h1>Ocean</h1>',
        "  <p>Six colors on top of the dark theme's fonts and scale.</p>",
        '  <Fragment>',
        '    <ul>',
        '      <li>',
        '        <code>--rs-bg</code> and <code>--rs-fg</code> set the mood',
        '      </li>',
        '      <li>',
        '        <code>--rs-accent</code> carries the brand',
        '      </li>',
        '    </ul>',
        '  </Fragment>',
        '</Slide>',
      ),
    ),
  },

  // ---------- Core API ----------
  'core-slide-notes': {
    render: () => (
      <>
        <h1>Migration plan</h1>
        <p>The notes for this slide only show in the speaker view.</p>
      </>
    ),
    code: slidesExample(
      IMPORT.core('Slide'),
      lines(
        '<Slide notes="Mention the migration deadline.">',
        '  <h1>Migration plan</h1>',
        '  <p>The notes for this slide only show in the speaker view.</p>',
        '</Slide>',
      ),
    ),
  },

  'core-fragment-explicit': {
    render: () => (
      <>
        <h2>Explicit steps</h2>
        <Fragment><p>First (step 1)</p></Fragment>
        <Fragment><p>Second (step 2)</p></Fragment>
        <Fragment step={2}><p>Also step 2</p></Fragment>
        <Fragment><p>Third (step 3)</p></Fragment>
      </>
    ),
    code: slidesExample(
      IMPORT.core('Slide', 'Fragment'),
      lines(
        '<Slide>',
        '  <h2>Explicit steps</h2>',
        '  <Fragment><p>First (step 1)</p></Fragment>',
        '  <Fragment><p>Second (step 2)</p></Fragment>',
        '  <Fragment step={2}><p>Also step 2</p></Fragment>',
        '  <Fragment><p>Third (step 3)</p></Fragment>',
        '</Slide>',
      ),
    ),
  },
}
