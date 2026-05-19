import { useState, useMemo, useCallback } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { Theme } from './types.js'
import { ThemeContext } from './context.js'
import type { ThemeContextValue } from './context.js'
import './reset.css'

export interface ThemeProviderProps {
  theme: Theme
  children: ReactNode
}

export function ThemeProvider({ theme, children }: ThemeProviderProps) {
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
      {theme.styles && <style>{theme.styles}</style>}
      <div style={style} data-theme={theme.name}>
        {children}
      </div>
    </ThemeContext>
  )
}
