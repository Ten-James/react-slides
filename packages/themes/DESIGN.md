# @react-slides/themes

Theme primitives and ready-made themes. Not required — framework works without themes. This package provides CSS variable conventions and pre-built visual styles.

**Dependencies:** none
**Peer dependencies:** `@react-slides/core`

---

## Exports

```
@react-slides/themes
  ├── primitives: ThemeProvider, useTheme, defineTheme
  ├── themes:     minimal, dark, light, corporate, hacker
  └── css:        base reset stylesheet
```

---

## Philosophy

Themes are CSS variable dictionaries + optional base styles. Not component libraries. They set design tokens — user's components consume them.

Framework provides no built-in styles. Themes are the opt-in styling layer.

---

## Theme Definition

```tsx
interface Theme {
  name: string
  variables: Record<string, string>    // CSS custom properties
  styles?: string                       // additional CSS (fonts, resets, etc.)
}
```

```tsx
import { defineTheme } from '@react-slides/themes'

const myTheme = defineTheme({
  name: 'my-theme',
  variables: {
    '--rs-bg': '#1a1a2e',
    '--rs-fg': '#eaeaea',
    '--rs-accent': '#e94560',
    '--rs-font-heading': '"Inter", sans-serif',
    '--rs-font-body': '"Inter", sans-serif',
    '--rs-font-code': '"JetBrains Mono", monospace',
    '--rs-font-size-h1': '3.5rem',
    '--rs-font-size-h2': '2.5rem',
    '--rs-font-size-body': '1.5rem',
    '--rs-spacing-slide': '4rem',
    '--rs-radius': '8px',
    '--rs-code-bg': '#16213e',
    '--rs-highlight-bg': 'rgba(233, 69, 96, 0.2)',
    '--rs-fragment-transition': 'all 0.3s ease',
  },
  styles: `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=JetBrains+Mono&display=swap');
  `,
})
```

### Variable Namespace

All theme variables prefixed `--rs-` to avoid collision.

**Required variables** (themes must define):
```
--rs-bg                  slide background
--rs-fg                  primary text color
--rs-accent              accent/highlight color
--rs-font-heading        heading font family
--rs-font-body           body font family
--rs-font-code           code font family
```

**Optional variables** (with sensible defaults):
```
--rs-font-size-h1        heading sizes
--rs-font-size-h2
--rs-font-size-h3
--rs-font-size-body
--rs-font-size-code
--rs-spacing-slide       slide padding
--rs-radius              border radius
--rs-code-bg             code block background
--rs-highlight-bg        highlighted element background
--rs-fragment-transition default fragment CSS transition
--rs-muted               secondary/muted text
--rs-border              border color
--rs-shadow              box shadow
```

---

## ThemeProvider

```tsx
interface ThemeProviderProps {
  theme: Theme
  children: ReactNode
}
```

Injects CSS variables onto a container `<div>` wrapping the presentation:

```tsx
function ThemeProvider({ theme, children }: ThemeProviderProps) {
  const style = Object.fromEntries(
    Object.entries(theme.variables).map(([k, v]) => [k, v])
  )

  return (
    <>
      {theme.styles && <style>{theme.styles}</style>}
      <div style={style} data-theme={theme.name}>
        {children}
      </div>
    </>
  )
}
```

Usage:
```tsx
import { PresentationViewer } from '@react-slides/viewer'
import { ThemeProvider, dark } from '@react-slides/themes'

<ThemeProvider theme={dark}>
  <PresentationViewer>
    <Slide>...</Slide>
  </PresentationViewer>
</ThemeProvider>
```

---

## useTheme

```tsx
function useTheme(): Theme & {
  setVariable(name: string, value: string): void  // runtime override
}
```

Access current theme from any component. `setVariable` for per-slide overrides:

```tsx
function SpecialSlide() {
  const { setVariable } = useTheme()
  useEffect(() => {
    setVariable('--rs-bg', '#000')  // black background for this slide
  }, [])
  return <Slide>...</Slide>
}
```

---

## Built-in Themes

### minimal

Clean, whitespace-heavy. Light background, dark text. Good default.
```
--rs-bg: #ffffff
--rs-fg: #1a1a1a
--rs-accent: #2563eb
```

### dark

Dark background, light text. High contrast.
```
--rs-bg: #0f0f0f
--rs-fg: #f5f5f5
--rs-accent: #38bdf8
```

### light

Warm light background. Softer than minimal.
```
--rs-bg: #fafaf9
--rs-fg: #292524
--rs-accent: #d97706
```

### corporate

Professional, muted palette. Safe for business presentations.
```
--rs-bg: #ffffff
--rs-fg: #374151
--rs-accent: #1e40af
```

### hacker

Terminal-inspired. Monospace everything, green on black.
```
--rs-bg: #0a0a0a
--rs-fg: #00ff41
--rs-accent: #00ff41
--rs-font-heading: monospace
--rs-font-body: monospace
```

---

## Base Reset

Optional CSS reset for consistent slide rendering:

```tsx
import '@react-slides/themes/reset.css'
```

Contains:
- Box-sizing reset
- Margin/padding reset
- Heading sizes mapped to `--rs-font-size-*` variables
- Code blocks styled with `--rs-font-code` and `--rs-code-bg`
- Fragment transition from `--rs-fragment-transition`
- No colors or fonts hardcoded — everything from variables

User can skip reset entirely and style from scratch.

---

## Theme Composition

Themes can extend each other:

```tsx
import { dark, defineTheme } from '@react-slides/themes'

const myDark = defineTheme({
  ...dark,
  name: 'my-dark',
  variables: {
    ...dark.variables,
    '--rs-accent': '#ff6b6b',       // override just accent
    '--rs-font-heading': '"Playfair Display", serif',
  },
})
```

No inheritance magic — plain object spread.
