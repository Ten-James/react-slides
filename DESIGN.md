# react-slides — Monorepo Design Overview

React meta-framework for presentations. Minimal opinions, maximum composability. State machine + primitives — user brings everything else.

---

## Philosophy

- Not a slide framework with React bindings — React-first toolkit where slides are just components
- Like Radix is to MUI — primitives, not prescriptions
- Core is tiny: state machine + context + components
- Everything else opt-in
- Works with any styling solution

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        User's Presentation                       │
│                                                                  │
│  ┌──────────────────┐  ┌──────────────────┐  ┌───────────────┐  │
│  │    themes         │  │  plugin-shiki    │  │ plugin-motion │  │
│  │  (CSS variables)  │  │  (highlighter)   │  │  (animation)  │  │
│  └────────┬─────────┘  └────────┬─────────┘  └───────┬───────┘  │
│           │                     │                     │          │
│  ┌────────┴─────────────────────┴─────────────────────┴───────┐  │
│  │                         viewer                              │  │
│  │  viewport · controls · speaker view · overview              │  │
│  └────────────────────────────┬────────────────────────────────┘  │
│                               │                                   │
│  ┌────────────────────────────┴────────────────────────────────┐  │
│  │                          core                                │  │
│  │  state machine · contexts · components · hooks · types      │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                    │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │                          cli                                │   │
│  │  dev server · build · pdf export · init                    │   │
│  └────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────┘
```

---

## Packages

| Package | Path | Description |
|---------|------|-------------|
| [`@react-slides/core`](packages/core/DESIGN.md) | `packages/core` | State machine, PresentationContext, SlideContext, components (Presentation, Slide, Fragment), hooks, plugin/control interfaces, code/diagram primitives |
| [`@react-slides/viewer`](packages/viewer/DESIGN.md) | `packages/viewer` | Browser rendering — viewport scaling, control adapters (keyboard, touch, hash), speaker view, overview grid, fullscreen |
| [`@react-slides/cli`](packages/cli/DESIGN.md) | `packages/cli` | Dev server, production build, PDF/HTML export, project scaffolding. Wraps Vite |
| [`@react-slides/themes`](packages/themes/DESIGN.md) | `packages/themes` | CSS variable theme system, ThemeProvider, built-in themes (minimal, dark, light, corporate, hacker) |
| [`@react-slides/plugin-shiki`](packages/plugin-shiki/DESIGN.md) | `packages/plugin-shiki` | Shiki syntax highlighter adapter for CodeStepper/CodeDiff |
| [`@react-slides/plugin-mermaid`](packages/plugin-mermaid/DESIGN.md) | `packages/plugin-mermaid` | Mermaid diagram adapter for DiagramStepper — maps Mermaid nodes to regions |
| [`@react-slides/plugin-motion`](packages/plugin-motion/DESIGN.md) | `packages/plugin-motion` | Framer Motion presets for Fragment/DiagramRegion animations |
| `@react-slides/example` | `packages/example` | Reference presentation showcasing all features (private, not published) |

---

## Dependency Graph

```
core  ←── viewer ←── cli
  ↑         ↑
  ├── plugin-shiki
  ├── plugin-mermaid
  ├── plugin-motion
  └── themes
```

`core` has zero non-React dependencies. Everything else is additive.

---

## Two Contexts (core)

Central architectural pattern. Two nested React contexts:

**PresentationContext** — global, provided by `<Presentation>`:
- `slideIndex`, `totalSlides`, `mode`
- `next()`, `prev()`, `goTo()`, `setMode()`
- Slide registry (internal)

**SlideContext** — per-slide, provided by each `<Slide>`:
- `slideId`, `slideIndex`, `stepIndex`, `totalSteps`, `isActive`
- `registerFragment()`, `unregisterFragment()` (internal, for auto-step inference)
- `notes`, `meta`

Hooks: `usePresentation()`, `useSlide()`, `usePresentationSlide()`

---

## Fragment Auto-Inference (core)

Fragments without explicit `step` prop register with SlideContext in render order → get sequential step numbers starting from 1.

```tsx
<Slide>
  <Fragment><p>Step 1 (auto)</p></Fragment>
  <Fragment><p>Step 2 (auto)</p></Fragment>
  <Fragment step={2}><p>Also step 2 (explicit)</p></Fragment>
  <Fragment><p>Step 3 (auto)</p></Fragment>
</Slide>
```

Explicit `step` always wins. Auto fills gaps. `<FragmentGroup>` for multi-element same-step.

---

## Quick Start (all packages together)

```tsx
import { Presentation, Slide, Fragment, CodeStepper, DiagramStepper, DiagramRegion } from '@react-slides/core'
import { PresentationViewer, keyboard, touch } from '@react-slides/viewer'
import { ThemeProvider, dark } from '@react-slides/themes'
import { ShikiHighlighter } from '@react-slides/plugin-shiki'
import { MotionFragment, fadeIn, slideUp } from '@react-slides/plugin-motion'

export default function MySlides() {
  return (
    <ThemeProvider theme={dark}>
      <PresentationViewer
        controls={[keyboard(), touch()]}
        viewport={{ width: 1920, height: 1080 }}
      >
        <Slide>
          <h1>Title</h1>
          <MotionFragment animation={fadeIn}>
            <p>Subtitle</p>
          </MotionFragment>
        </Slide>

        <Slide>
          <CodeStepper
            language="typescript"
            highlighter={ShikiHighlighter}
            steps={[
              { lines: [1, 2] },
              { lines: [1, 5], highlight: [3, 4, 5] },
            ]}
          >
{`const a = 1
const b = 2
function add() {
  return a + b
}`}
          </CodeStepper>
        </Slide>
      </PresentationViewer>
    </ThemeProvider>
  )
}
```
