/** A theme: a name, CSS variables applied by `<ThemeProvider>`, and optional CSS injected once. */
export interface Theme {
  name: string
  variables: Record<string, string>
  styles?: string
}
