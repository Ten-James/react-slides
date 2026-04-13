import { createContext } from 'react'
import type { Theme } from './types.js'

export interface ThemeContextValue extends Theme {
  setVariable(name: string, value: string): void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
