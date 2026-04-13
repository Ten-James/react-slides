# @react-slides/core

Heart of the framework. Zero-dependency state machine, contexts, components, hooks, and type contracts. Everything else builds on this.

**Peer dependencies:** `react`, `react-dom`
**No other dependencies.** Core must stay tiny.

---

## Exports

```
@react-slides/core
  ├── components: Presentation, Slide, Fragment, FragmentGroup
  ├── contexts:   PresentationContext, SlideContext
  ├── hooks:      usePresentation, useSlide, usePresentationSlide, useFragment, useDiagramRegion
  ├── primitives: CodeStepper, CodeDiff, DiagramStepper, DiagramRegion
  ├── types:      all interfaces and type aliases
  └── utils:      isFragmentVisible, createPlugin, createControlAdapter
```

---

## Contexts

Two nested React contexts. Strict separation of concerns.

### PresentationContext

Provided by `<Presentation>`. Available everywhere inside presentation tree.

```tsx
interface PresentationContextValue {
  // State
  slideIndex: number               // current active slide (0-based)
  totalSlides: number              // total registered slides
  mode: PresentationMode           // 'present' | 'overview' | 'speaker'

  // Navigation
  next(): void                     // advance step or slide
  prev(): void                     // go back step or slide
  goTo(slide: number, step?: number): void

  // Mode
  setMode(mode: PresentationMode): void

  // Internal — used by <Slide> for registration
  /** @internal */
  registry: SlideRegistry
}

type PresentationMode = 'present' | 'overview' | 'speaker'

const PresentationContext = createContext<PresentationContextValue | null>(null)
```

### SlideContext

Provided by each `<Slide>`. Available to all children of that slide.

```tsx
interface SlideContextValue {
  // Identity
  slideId: string                  // unique ID for this slide
  slideIndex: number               // position in presentation

  // Step state
  stepIndex: number                // current step within slide (0 = no fragments visible)
  totalSteps: number               // from registered fragments or explicit override
  isActive: boolean                // is this the currently displayed slide

  // Fragment registration — used by <Fragment> to auto-assign steps
  /** @internal */
  registerFragment(id: string, explicitStep?: number): number
  unregisterFragment(id: string): void

  // Metadata
  notes?: ReactNode
  meta?: Record<string, unknown>
}

const SlideContext = createContext<SlideContextValue | null>(null)
```

---

## Hooks

```tsx
// Global presentation state — works anywhere inside <Presentation>
function usePresentation(): PresentationContextValue

// Slide-local state — works anywhere inside a <Slide>
function useSlide(): SlideContextValue

// Convenience merge of both
function usePresentationSlide(): PresentationContextValue & SlideContextValue

// Fragment visibility — used inside Fragment internals or custom fragment-like components
function useFragment(step: number | number[], exit?: number): {
  visible: boolean
  entered: boolean    // was hidden, now visible
  exited: boolean     // was visible, now hidden
  step: number | number[]
}

// Diagram region visibility — used inside DiagramRegion or custom region components
function useDiagramRegion(id: string): {
  visible: boolean
  highlighted: boolean
}
```

All hooks throw if used outside required context boundary. No silent `null` returns.

---

## State Machine

Core navigation logic. Framework-agnostic — could be extracted to standalone function.

```ts
interface PresentationState {
  slideIndex: number
  stepIndex: number
  totalSlides: number
  stepsForSlide: number[]
  mode: PresentationMode
}

// Navigation
next(state): PresentationState
  if stepIndex < stepsForSlide[slideIndex] → stepIndex++
  else if slideIndex < totalSlides - 1     → slideIndex++, stepIndex = 0

prev(state): PresentationState
  if stepIndex > 0       → stepIndex--
  else if slideIndex > 0 → slideIndex--, stepIndex = stepsForSlide[slideIndex - 1]

goTo(state, slide, step?): PresentationState
  → slideIndex = slide, stepIndex = step ?? 0
```

Step 0 = slide visible, no fragments yet. Step 1 = first fragment visible.

State machine is a pure reducer — no side effects. `<Presentation>` wraps it in `useReducer`.

---

## Components

### `<Presentation>`

```tsx
interface PresentationProps {
  children: ReactNode
  plugins?: Plugin[]
  controls?: ControlAdapter[]
  onSlideChange?: (e: NavigationEvent) => void
  onStepChange?: (e: NavigationEvent) => void
  startAt?: { slide: number; step?: number }
}
```

Responsibilities:
- Provides `PresentationContext`
- Owns state machine (`useReducer`)
- Collects `<Slide>` registrations via context
- Mounts plugins and control adapters on effect
- Renders all children (active/inactive filtering happens in `<Slide>`)

### `<Slide>`

```tsx
interface SlideProps {
  children: ReactNode
  id?: string                      // for deep linking
  steps?: number                   // explicit step count override
  layout?: ComponentType<LayoutProps>
  notes?: ReactNode
  meta?: Record<string, unknown>
}
```

Responsibilities:
- Self-registers with `PresentationContext.registry` on mount
- Provides `SlideContext` to children
- Manages fragment auto-registration (counter + map)
- Returns `null` when not active (unless overview mode)

### `<Fragment>`

```tsx
interface FragmentProps {
  children: ReactNode
  step?: number | number[]         // auto-inferred from render order if omitted
  exit?: number                    // when to hide
  as?: ElementType                 // wrapper element, default 'div'
  className?: string
  activeClassName?: string
  exitClassName?: string
  style?: CSSProperties
}
```

Registers with `SlideContext.registerFragment()` on mount. Gets auto-assigned step if `step` omitted.

Renders:
```tsx
<div
  data-fragment-visible={visible}
  data-fragment-step={assignedStep}
  data-fragment-state={'entered' | 'exited' | 'hidden'}
  className={cn(className, visible && activeClassName, exited && exitClassName)}
>
  {children}
</div>
```

No built-in animations. Data attributes only. CSS handles visibility.

### `<FragmentGroup>`

Registers as single fragment. All children share one step.

```tsx
<FragmentGroup>
  <p>These two</p>
  <p>appear together</p>
</FragmentGroup>
```

### Fragment Visibility Resolution

```ts
function isFragmentVisible(
  step: number | number[],
  exit: number | undefined,
  currentStep: number
): boolean {
  if (Array.isArray(step)) return step.includes(currentStep)
  if (exit !== undefined) return currentStep >= step && currentStep < exit
  return currentStep >= step
}
```

Exported as utility — useful for custom fragment-like components.

---

## Code Primitives

Specialized components for progressive code reveal. BYO highlighter.

### `<CodeStepper>`

```tsx
interface CodeStepperProps {
  children: string                 // raw code string
  language?: string
  highlighter?: ComponentType<HighlighterProps>
  steps: CodeStep[]
}

interface CodeStep {
  lines?: [number, number]         // visible line range [from, to] inclusive
  highlight?: number[]             // emphasized lines
  focus?: [number, number]         // scroll window
  annotation?: ReactNode
  annotationLine?: number
}
```

Integrates with SlideContext — each CodeStep maps to one presentation step. Component reads `stepIndex` from `useSlide()`.

### `<CodeDiff>`

```tsx
interface CodeDiffProps {
  highlighter?: ComponentType<HighlighterProps>
  steps: { code: string; highlight?: number[] }[]
}
```

Each step is complete code snapshot. Framework handles diff/transition.

### HighlighterProps Contract

```tsx
interface HighlighterProps {
  code: string
  language: string
  lines: { number: number; highlighted: boolean; dimmed: boolean }[]
}
```

Any component implementing this interface works as highlighter. Core provides no highlighter — see `@react-slides/plugin-shiki`.

---

## Diagram Primitives

### `<DiagramStepper>`

```tsx
interface DiagramStepperProps {
  children: ReactNode
  steps: DiagramStep[]
}

interface DiagramStep {
  show?: string[]
  hide?: string[]
  highlight?: string[]
  className?: string
}
```

Provides diagram context to children. Reads `stepIndex` from `useSlide()`.

### `<DiagramRegion>`

```tsx
interface DiagramRegionProps {
  id: string
  children: ReactNode
  as?: 'g' | 'div'                 // default: 'g' (SVG) 
}
```

Renders wrapper with data attributes:
```tsx
<g data-region={id} data-region-visible={visible} data-region-highlighted={highlighted}>
  {children}
</g>
```

CSS controls visibility. No built-in show/hide logic beyond data attributes.

---

## Slide Registration

Context-based, not `Children.map`. Slides self-register on mount.

```tsx
// Inside <Slide>
const presentation = usePresentation()
const id = useId()

useEffect(() => {
  presentation.registry.register(id)
  return () => presentation.registry.unregister(id)
}, [])
```

Registration order = render order = slide order.

`SlideRegistry` interface:
```tsx
interface SlideRegistry {
  register(id: string): void
  unregister(id: string): void
  indexOf(id: string): number
  getSlideCount(): number
}
```

---

## Plugin Interface

```tsx
interface Plugin {
  name: string
  setup(ctx: PluginContext): void | (() => void)
}

interface PluginContext {
  getState(): PresentationState
  on(event: 'slideChange', handler: (e: SlideChangeEvent) => void): void
  on(event: 'stepChange', handler: (e: StepChangeEvent) => void): void
  on(event: 'modeChange', handler: (e: ModeChangeEvent) => void): void
  registerControl(adapter: ControlAdapter): void
  registerRenderer(name: string, renderer: ComponentType): void
}
```

Plugins are setup functions. Return cleanup function for teardown. No plugin does anything user couldn't do manually — just packaged patterns.

---

## Control Adapter Interface

```tsx
interface ControlAdapter {
  name: string
  setup(actions: NavigationActions): void | (() => void)
}

interface NavigationActions {
  next(): void
  prev(): void
  goTo(slide: number, step?: number): void
  setMode(mode: PresentationMode): void
}
```

Core defines interface only. Concrete adapters (keyboard, touch) live in `@react-slides/viewer`.

---

## Layout Interface

```tsx
interface LayoutProps {
  children: ReactNode
  slideIndex: number
  totalSlides: number
}
```

Layouts are plain React components. No magic. `<Slide layout={MyLayout}>` wraps children in layout component.
