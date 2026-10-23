import { useState, useMemo, useCallback } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { Theme } from './types.js'
import { ThemeContext } from './context.js'
import type { ThemeContextValue } from './context.js'
import { resetCss } from './reset.js'

export interface ThemeProviderProps {
  theme: Theme
  children: ReactNode
  /**
   * Include the bundled reset and default slide typography
   * (`@react-slides/themes/reset.css`). It is inserted before your own
   * stylesheets with zero-specificity scoping, so your styles override it.
   * Set to `false` to style slides from scratch.
   * @default true
   */
  reset?: boolean
}

export function ThemeProvider({ theme, children, reset = true }: ThemeProviderProps) {
  const [overrides, setOverrides] = useState<Record<string, string>>({})

  const setVariable = useCallback((name: string, value: string) => {
    setOverrides((prev) => ({ ...prev, [name]: value }))
  }, [])

  const mergedVariables = useMemo(
    () => ({ ...theme.variables, ...overrides }),
    [theme.variables, overrides],
  )

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      name: theme.name,
      variables: mergedVariables,
      styles: theme.styles,
      setVariable,
    }),
    [theme.name, mergedVariables, theme.styles, setVariable],
  )

  const style = {
    ...(mergedVariables as CSSProperties),
    display: 'contents',
  }

  return (
    <ThemeContext value={contextValue}>
      {/* React hoists this into <head>, ahead of your stylesheets, once per document */}
      {reset && (
        <style href="@react-slides/themes/reset.css" precedence="react-slides-reset">
          {resetCss}
        </style>
      )}
      {theme.styles && <style>{theme.styles}</style>}
      <div style={style} data-theme={theme.name}>
        {children}
      </div>
    </ThemeContext>
  )
}
