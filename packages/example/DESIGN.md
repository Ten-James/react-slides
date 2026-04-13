# @react-slides/example

Reference presentation showcasing all framework features. Serves as both documentation and integration test.

**Not published to npm.** Lives in monorepo as `"private": true`.

---

## Purpose

- Demonstrate every core feature in working context
- Serve as visual regression test surface
- Provide copy-paste starting points for users
- Validate that all packages integrate correctly

---

## Slides Structure

```tsx
// slides.tsx
import { Presentation, Slide, Fragment, FragmentGroup, CodeStepper, CodeDiff, DiagramStepper, DiagramRegion } from '@react-slides/core'
import { PresentationViewer, keyboard, touch } from '@react-slides/viewer'
import { ShikiHighlighter } from '@react-slides/plugin-shiki'
import { MermaidAdapter } from '@react-slides/plugin-mermaid'
import { fadeIn, slideUp } from '@react-slides/plugin-motion'
import { darkTheme } from '@react-slides/themes'
```

### Slide Coverage

Each slide demonstrates one feature:

1. **Title slide** — basic Slide with no fragments
2. **Fragment auto-inference** — Fragments without explicit step, sequential reveal
3. **Fragment with exit** — fragments that appear and disappear
4. **FragmentGroup** — multiple elements on same step
5. **Explicit step mixing** — auto + explicit steps together
6. **CodeStepper** — progressive code reveal with Shiki
7. **CodeDiff** — before/after code transformation
8. **DiagramStepper + DiagramRegion** — SVG diagram reveal
9. **Mermaid integration** — MermaidAdapter with region mapping
10. **Custom layout** — user-defined TwoColumnLayout
11. **usePresentation hook** — custom ProgressBar component
12. **useSlide hook** — custom StepIndicator component
13. **Motion animations** — Framer Motion fragment presets
14. **Theme showcase** — theme variables in action

---

## Scripts

```json
{
  "scripts": {
    "dev": "react-slides dev",
    "build": "react-slides build",
    "export:pdf": "react-slides export --format pdf",
    "export:html": "react-slides export --format html"
  }
}
```

---

## Used As

- `pnpm dev` in monorepo root starts example for development
- CI runs `pnpm build` to verify no build errors
- Visual regression: screenshot each slide+step, compare to baseline
