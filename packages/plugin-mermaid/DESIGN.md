# @react-slides/plugin-mermaid

Mermaid diagram adapter for `DiagramStepper` from core. Bridges Mermaid's rendered SVG output with core's region-based reveal system.

**Dependencies:** `mermaid`
**Peer dependencies:** `@react-slides/core`, `react`

---

## Exports

```
@react-slides/plugin-mermaid
  └── MermaidAdapter            // React component — renders Mermaid chart with region mapping
```

---

## MermaidAdapter

Renders a Mermaid chart definition into SVG, then maps Mermaid node/edge IDs to `DiagramRegion` IDs for progressive reveal.

```tsx
interface MermaidAdapterProps {
  chart: string                    // Mermaid chart definition
  regionMap: Record<string, string> // mermaid node/edge ID → region ID
  config?: MermaidConfig           // pass-through Mermaid config
  className?: string
}
```

```tsx
import { DiagramStepper } from '@react-slides/core'
import { MermaidAdapter } from '@react-slides/plugin-mermaid'

<DiagramStepper steps={[
  { show: ['node-a'] },
  { show: ['node-a', 'node-b'], highlight: ['node-b'] },
  { show: ['node-a', 'node-b', 'edge-ab'] },
]}>
  <MermaidAdapter
    chart={`graph LR; A[Server] --> B[Database];`}
    regionMap={{
      'A': 'node-a',
      'B': 'node-b',
      'A-B': 'edge-ab',
    }}
  />
</DiagramStepper>
```

---

## How It Works

1. **Render phase:** Mermaid renders chart definition to SVG (via `mermaid.render()`)
2. **Post-render:** Adapter walks rendered SVG DOM, finds nodes/edges by Mermaid's internal IDs
3. **Region wrapping:** Each mapped element gets wrapped in a `<g>` with `data-region` attributes matching `regionMap` values
4. **Context bridge:** Adapter reads `DiagramStepper`'s context (via `useDiagramRegion`) to apply visibility

### SVG DOM Manipulation

Mermaid assigns predictable CSS classes and IDs to nodes/edges:
- Nodes: `.node` elements with ID patterns
- Edges: `.edge-path` elements
- Labels: associated `<text>` elements

Adapter post-processes rendered SVG:
```tsx
function MermaidAdapter({ chart, regionMap, config }: MermaidAdapterProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // 1. Render Mermaid to SVG
    const { svg } = await mermaid.render('mermaid-diagram', chart)
    containerRef.current.innerHTML = svg

    // 2. Walk SVG, wrap matched elements with region groups
    for (const [mermaidId, regionId] of Object.entries(regionMap)) {
      const element = findMermaidElement(containerRef.current, mermaidId)
      if (element) wrapWithRegion(element, regionId)
    }
  }, [chart, regionMap])

  return <div ref={containerRef} />
}
```

### Region Visibility

Wrapped `<g>` elements use same data attributes as core's `<DiagramRegion>`:
```html
<g data-region="node-a" data-region-visible="true" data-region-highlighted="false">
  <!-- original Mermaid SVG content -->
</g>
```

CSS controls visibility — same as native `DiagramRegion` usage.

---

## Mermaid Config Pass-through

```tsx
<MermaidAdapter
  chart={chart}
  regionMap={regionMap}
  config={{
    theme: 'dark',
    flowchart: { curve: 'basis' },
  }}
/>
```

Full Mermaid config available. Adapter passes directly to `mermaid.initialize()`.

---

## Supported Diagram Types

Region mapping works with any Mermaid diagram type that produces identifiable SVG elements:

- `graph` / `flowchart` — nodes + edges
- `sequenceDiagram` — actors + messages
- `classDiagram` — classes + relationships
- `erDiagram` — entities + relationships
- `stateDiagram` — states + transitions

Each type has different internal ID patterns. Adapter normalizes lookup across types.

---

## Limitations

- Mermaid renders async — component uses Suspense or loading state
- Region mapping is manual — user must know Mermaid node IDs
- Complex diagrams may have non-obvious internal IDs — adapter logs warnings for unmapped `regionMap` entries
- Mermaid's SVG output can change between versions — adapter targets Mermaid v10+
