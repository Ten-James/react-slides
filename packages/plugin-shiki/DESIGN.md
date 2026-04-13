# @react-slides/plugin-shiki

Shiki syntax highlighter adapter for `CodeStepper` and `CodeDiff` from core.

**Dependencies:** `shiki`
**Peer dependencies:** `@react-slides/core`, `react`

---

## Exports

```
@react-slides/plugin-shiki
  └── ShikiHighlighter          // React component implementing HighlighterProps
```

---

## ShikiHighlighter

Implements core's `HighlighterProps` contract using Shiki.

```tsx
interface HighlighterProps {
  code: string
  language: string
  lines: { number: number; highlighted: boolean; dimmed: boolean }[]
}
```

```tsx
import { ShikiHighlighter } from '@react-slides/plugin-shiki'
import { CodeStepper } from '@react-slides/core'

<CodeStepper
  language="typescript"
  highlighter={ShikiHighlighter}
  steps={[
    { lines: [1, 3] },
    { lines: [1, 7], highlight: [5, 6, 7] },
  ]}
>
{`const x = 1
const y = 2
const z = x + y`}
</CodeStepper>
```

---

## Configuration

Shiki needs async initialization (loading themes + languages). Two approaches:

### Option A: Pre-configured export

```tsx
import { createShikiHighlighter } from '@react-slides/plugin-shiki'

// Create configured instance (call once at app level)
const ShikiHighlighter = await createShikiHighlighter({
  theme: 'github-dark',
  langs: ['typescript', 'rust', 'bash'],
})

// Use in slides
<CodeStepper highlighter={ShikiHighlighter} language="typescript" steps={steps}>
  {code}
</CodeStepper>
```

### Option B: Lazy loading with Suspense

```tsx
import { ShikiHighlighter } from '@react-slides/plugin-shiki'

// Uses Shiki's lazy loading — wraps in Suspense internally
// Default theme: 'github-dark', loads languages on demand
<CodeStepper highlighter={ShikiHighlighter} language="typescript" steps={steps}>
  {code}
</CodeStepper>
```

Option B is simpler for most users. Option A for full control.

---

## Rendering

For each line in `lines` prop:

- `highlighted: true` → render with full opacity, optional highlight background
- `dimmed: true` → render with reduced opacity (e.g., 0.4)
- Neither → render normally

Shiki tokenizes code, plugin maps tokens to lines, applies dim/highlight via inline styles or CSS classes.

Output structure:
```html
<pre data-language="typescript">
  <code>
    <span data-line="1" data-highlighted="false" data-dimmed="false">
      <!-- Shiki tokens -->
    </span>
    <span data-line="2" data-highlighted="true" data-dimmed="false">
      <!-- Shiki tokens -->
    </span>
  </code>
</pre>
```

Data attributes for CSS customization. Plugin provides sensible defaults but user can override.

---

## Theme Support

Shiki themes passed through:

```tsx
createShikiHighlighter({
  theme: 'one-dark-pro',        // any Shiki theme
  // or dual themes:
  themes: { light: 'github-light', dark: 'github-dark' },
})
```

Dual themes integrate with `@react-slides/themes` if used — follows `prefers-color-scheme` or theme context.
