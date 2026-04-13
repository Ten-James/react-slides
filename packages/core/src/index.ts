// Components
export { Presentation } from './components/Presentation.js'
export { Slide } from './components/Slide.js'
export { Fragment } from './components/Fragment.js'
export { FragmentGroup } from './components/FragmentGroup.js'
export { CodeStepper } from './components/CodeStepper.js'
export { CodeDiff } from './components/CodeDiff.js'
export { DiagramStepper } from './components/DiagramStepper.js'
export { DiagramRegion } from './components/DiagramRegion.js'

// Hooks
export { usePresentation, useSlide, usePresentationSlide, useFragment, useDiagramRegion } from './hooks.js'

// Contexts
export { PresentationContext, SlideContext, DiagramStepperContext } from './contexts.js'

// Utils
export { isFragmentVisible } from './utils.js'

// State machine (for advanced usage / testing)
export { presentationReducer, createInitialState } from './state-machine.js'
export type { PresentationAction } from './state-machine.js'

// Types
export type {
  PresentationMode,
  PresentationState,
  PresentationContextValue,
  SlideContextValue,
  SlideRegistry,
  NavigationEvent,
  SlideChangeEvent,
  StepChangeEvent,
  ModeChangeEvent,
  Plugin,
  PluginContext,
  ControlAdapter,
  NavigationActions,
  LayoutProps,
  PresentationProps,
  SlideProps,
  FragmentProps,
  FragmentGroupProps,
  HighlighterProps,
  CodeStep,
  CodeStepperProps,
  CodeDiffProps,
  DiagramStep,
  DiagramStepperProps,
  DiagramRegionProps,
  DiagramStepperContextValue,
  AnimationConfig,
} from './types.js'
