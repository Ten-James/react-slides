import { createContext } from 'react'
import type { DiagramStepperContextValue, PresentationContextValue, SlideContextValue } from './types.js'

export const PresentationContext = createContext<PresentationContextValue | null>(null)
PresentationContext.displayName = 'PresentationContext'

export const SlideContext = createContext<SlideContextValue | null>(null)
SlideContext.displayName = 'SlideContext'

export const DiagramStepperContext = createContext<DiagramStepperContextValue | null>(null)
DiagramStepperContext.displayName = 'DiagramStepperContext'
