import { defineTheme } from '../define-theme.js'
import { scale, slideStyles } from './shared.js'

/** Phosphor green on black, prompt-style headings and a blinking cursor. JetBrains Mono. */
export const hacker = defineTheme({
  name: 'hacker',
  variables: {
    '--rs-bg': '#0a0d0b',
    '--rs-fg': '#c6f3d2',
    '--rs-accent': '#3cf07f',
    '--rs-font-heading': '"JetBrains Mono", "Fira Code", monospace',
    '--rs-font-body': '"JetBrains Mono", "Fira Code", monospace',
    '--rs-font-code': '"JetBrains Mono", "Fira Code", monospace',
    ...scale,
    '--rs-heading-weight': '700',
    '--rs-heading-tracking': '-0.02em',
    '--rs-heading-prefix': "'> '",
    '--rs-subheading-prefix': "'# '",
    '--rs-heading-cursor': "'_'",
    '--rs-font-size-h1': '4.5rem',
    '--rs-font-size-h2': '3.25rem',
    '--rs-font-size-body': '1.75rem',
    '--rs-radius': '2px',
    '--rs-code-bg': '#0f1712',
    '--rs-highlight-bg': 'rgba(60, 240, 127, 0.12)',
    '--rs-fragment-transition': 'all 0.2s ease',
    '--rs-muted': '#5e9c72',
    '--rs-border': '#1d2e23',
    '--rs-shadow': '0 0 0 1px rgba(60, 240, 127, 0.12)',
  },
  styles: slideStyles('family=JetBrains+Mono:wght@400..700'),
})
