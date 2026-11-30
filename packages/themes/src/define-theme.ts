import type { Theme } from './types.js'

/** Identity helper that types a theme object. Spread a built-in theme to start from it. */
export function defineTheme(theme: Theme): Theme {
  return theme
}
