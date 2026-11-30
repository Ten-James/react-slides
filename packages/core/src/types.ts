import type { ComponentType, CSSProperties, ElementType, ReactNode } from 'react'

// ---------- Presentation modes ----------

export type PresentationMode = 'present' | 'overview' | 'speaker'

// ---------- State ----------

export interface PresentationState {
  slideIndex: number
  stepIndex: number
  totalSlides: number
  stepsForSlide: number[]
  mode: PresentationMode
}

// ---------- Context values ----------

/** Keeps slides in render order so each `<Slide>` knows its index. */
export interface SlideRegistry {
  register(id: string): void
  unregister(id: string): void
  indexOf(id: string): number
  getSlideCount(): number
}

/** Value of `PresentationContext`, returned by `usePresentation()`: position, totals, mode and navigation. */
export interface PresentationContextValue {
  slideIndex: number
  totalSlides: number
  mode: PresentationMode
  next(): void
  prev(): void
  goTo(slide: number, step?: number): void
  setMode(mode: PresentationMode): void
  /** @internal */
  registry: SlideRegistry
  /** @internal — current step for the active slide */
  stepIndex: number
  /** @internal — update step count for a slide */
  updateSlideSteps(slideIndex: number, steps: number): void
  /** Default CSS applied to every slide wrapper */
  slideStyle?: CSSProperties
}

/** Value of `SlideContext`, returned by `useSlide()`: the slide's own index, current step and step total. */
export interface SlideContextValue {
  slideId: string
  slideIndex: number
  stepIndex: number
  totalSteps: number
  isActive: boolean
  /** @internal */
  registerFragment(id: string, explicitStep?: number): number
  unregisterFragment(id: string): void
  /** @internal — reserve `count` steps (CodeStepper, CodeDiff, DiagramStepper) */
  registerSteps(id: string, count: number): void
  /** @internal */
  unregisterSteps(id: string): void
  notes?: ReactNode
  meta?: Record<string, unknown>
}

// ---------- Events ----------

export interface NavigationEvent {
  slideIndex: number
  stepIndex: number
  previousSlideIndex: number
  previousStepIndex: number
}

export interface SlideChangeEvent extends NavigationEvent {
  type: 'slideChange'
}

export interface StepChangeEvent extends NavigationEvent {
  type: 'stepChange'
}

export interface ModeChangeEvent {
  type: 'modeChange'
  mode: PresentationMode
  previousMode: PresentationMode
}

// ---------- Plugin / Control ----------

export interface PluginContext {
  getState(): PresentationState
  on(event: 'slideChange' | 'stepChange' | 'modeChange', handler: (e: SlideChangeEvent | StepChangeEvent | ModeChangeEvent) => void): void
  registerControl(adapter: ControlAdapter): void
  registerRenderer(name: string, renderer: ComponentType): void
}

export interface Plugin {
  name: string
  setup(ctx: PluginContext): void | (() => void)
}

export interface NavigationActions {
  next(): void
  prev(): void
  goTo(slide: number, step?: number): void
  setMode(mode: PresentationMode): void
}

export interface ControlAdapter {
  name: string
  setup(actions: NavigationActions): void | (() => void)
}

// ---------- Component props ----------

export interface LayoutProps {
  children: ReactNode
  slideIndex: number
  totalSlides: number
}

export interface PresentationProps {
  children: ReactNode
  plugins?: Plugin[]
  controls?: ControlAdapter[]
  onSlideChange?: (e: NavigationEvent) => void
  onStepChange?: (e: NavigationEvent) => void
  startAt?: { slide: number; step?: number }
  slideStyle?: CSSProperties
}

export interface SlideProps {
  children: ReactNode
  id?: string
  steps?: number
  layout?: ComponentType<LayoutProps>
  notes?: ReactNode
  meta?: Record<string, unknown>
}

export interface FragmentProps {
  children: ReactNode
  step?: number | number[]
  exit?: number
  as?: ElementType
  className?: string
  activeClassName?: string
  exitClassName?: string
  style?: CSSProperties
}


// ---------- Code primitives ----------

/** Props a syntax highlighter receives from `CodeStepper` / `CodeDiff`. Implement this to plug in your own highlighter. */
export interface HighlighterProps {
  /** Code to render. `CodeStepper` passes only the lines of the current step's range. */
  code: string
  language: string
  /**
   * One entry per line of `code`, in order. `number` is the line's 1-based
   * position in the full snippet (e.g. 3–5 for a step with `lines: [3, 5]`),
   * so look tokens up by index, not by `number`.
   */
  lines: { number: number; highlighted: boolean; dimmed: boolean }[]
}

/** One step of a `CodeStepper`: which lines to show, highlight or focus, plus an optional annotation. */
export interface CodeStep {
  lines?: [number, number]
  highlight?: number[]
  focus?: [number, number]
  annotation?: ReactNode
  annotationLine?: number
}

export interface CodeStepperProps {
  children: string
  language?: string
  highlighter?: ComponentType<HighlighterProps>
  steps: CodeStep[]
}

export interface CodeDiffProps {
  highlighter?: ComponentType<HighlighterProps>
  steps: { code: string; highlight?: number[] }[]
}

// ---------- Diagram primitives ----------

/** One step of a `DiagramStepper`: region IDs to show, hide or highlight. */
export interface DiagramStep {
  show?: string[]
  hide?: string[]
  highlight?: string[]
  className?: string
}

export interface RegionAnimation {
  hidden: Record<string, string | number>
  visible: Record<string, string | number>
  transition?: string
}

export interface DiagramStepperProps {
  children: ReactNode
  steps: DiagramStep[]
  animation?: RegionAnimation
}

export interface DiagramRegionProps {
  id: string
  children: ReactNode
  as?: 'g' | 'div'
  animation?: RegionAnimation
}

// ---------- Diagram context ----------

/** Value of `DiagramStepperContext`, read by `DiagramRegion` and `useDiagramRegion()`. */
export interface DiagramStepperContextValue {
  visibleRegions: Set<string>
  highlightedRegions: Set<string>
  className?: string
  animation?: RegionAnimation
}

// ---------- Animation (extensibility) ----------

export interface AnimationConfig {
  enter?: string
  exit?: string
  duration?: number
  [key: string]: unknown
}
