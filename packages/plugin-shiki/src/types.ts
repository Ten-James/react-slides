export interface ShikiConfig {
  /** Single theme name. Defaults to 'github-dark'. */
  theme?: string
  /** Dual theme support for light/dark modes. */
  themes?: { light: string; dark: string }
  /** Languages to preload. */
  langs?: string[]
}
