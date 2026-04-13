# @react-slides/cli

Command-line tool for developing, building, and exporting presentations. Wraps Vite under the hood.

**Dependencies:** `vite`, `@react-slides/core`, `@react-slides/viewer`
**Install:** `pnpm add -D @react-slides/cli`
**Binary:** `react-slides` (or `rslides` alias)

---

## Commands

### `react-slides dev`

Start dev server with HMR.

```bash
react-slides dev [entry]        # default: ./slides.tsx or ./src/slides.tsx
  --port <number>               # default: 3000
  --open                        # open browser on start
  --host                        # expose to network (for presenter remote)
```

- Vite dev server with React Fast Refresh
- Auto-detects entry file: `slides.tsx`, `slides.jsx`, `src/slides.tsx`, `presentation.tsx`
- Injects `PresentationViewer` wrapper if entry exports raw `<Presentation>`
- HMR preserves current slide/step position

### `react-slides build`

Production build.

```bash
react-slides build [entry]
  --out <dir>                   # default: dist/
  --base <path>                 # base URL for deployment
```

- Vite production build
- Outputs static SPA (single HTML + JS bundle)
- Tree-shakes unused core/viewer code

### `react-slides export`

Export to static formats.

```bash
react-slides export [entry]
  --format <pdf|html>           # default: pdf
  --out <file|dir>              # default: slides.pdf or dist-html/
  --width <number>              # viewport width, default: 1920
  --height <number>             # viewport height, default: 1080
```

#### PDF Export

- Launches headless browser (Playwright)
- Renders each (slide, step) combination
- Captures screenshot per step
- Combines into PDF
- Respects viewport dimensions for page size

#### Static HTML Export

- Each slide+step → standalone HTML page
- No JavaScript required for viewing
- Navigation via `<a>` links between pages
- Good for sharing, embedding, accessibility

### `react-slides init`

Scaffold new presentation project.

```bash
react-slides init [dir]
  --template <minimal|full>     # default: minimal
  --pm <pnpm|npm|yarn>          # detect from environment
```

Minimal template:
```
my-slides/
  package.json
  slides.tsx
  tsconfig.json
```

Full template:
```
my-slides/
  package.json
  tsconfig.json
  src/
    slides.tsx
    theme.css
  public/
    images/
```

---

## Config File

Optional `react-slides.config.ts` (or `.js`, `.mjs`):

```tsx
import { defineConfig } from '@react-slides/cli'

export default defineConfig({
  entry: './src/slides.tsx',
  viewport: { width: 1920, height: 1080 },
  vite: {
    // pass-through Vite config
  },
  export: {
    pdf: {
      format: 'A4',             // or viewport-based
      quality: 90,
    },
  },
})
```

Config is optional — zero-config works with conventions.

---

## Entry File Contract

CLI expects entry file to export a React component (default export) that renders a presentation:

```tsx
// slides.tsx — default export
import { Presentation, Slide, Fragment } from '@react-slides/core'

export default function MySlides() {
  return (
    <Presentation>
      <Slide>
        <h1>Hello</h1>
        <Fragment><p>World</p></Fragment>
      </Slide>
    </Presentation>
  )
}
```

CLI wraps this in `PresentationViewer` from `@react-slides/viewer` automatically. User can opt out by exporting `PresentationViewer` directly.

---

## Dev Server Features

- **Slide position persistence:** navigating to slide 5 step 2, then saving file → HMR keeps position
- **Keyboard shortcut overlay:** `?` shows available shortcuts
- **Network URL:** `--host` shows QR code for mobile preview / remote control
- **Error overlay:** Vite error overlay for build errors
