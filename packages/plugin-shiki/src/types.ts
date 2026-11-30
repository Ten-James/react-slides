/** Options for `useShikiHighlighter()`: one theme or a light/dark pair, and languages to preload. */
export interface ShikiConfig {
  /** Single theme name. Defaults to 'github-dark'. */
  theme?: string
  /** Dual theme support for light/dark modes. */
  themes?: { light: string; dark: string }
  /** Languages to preload. */
  langs?: string[]
}
