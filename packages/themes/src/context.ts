import { createContext } from 'react'
import type { Theme } from './types.js'

/** Value returned by `useTheme()`: the active theme with overrides applied, plus `setVariable`. */
export interface ThemeContextValue extends Theme {
  setVariable(name: string, value: string): void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
