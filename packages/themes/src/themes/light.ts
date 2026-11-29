import { defineTheme } from '../define-theme.js'
import { scale, slideStyles } from './shared.js'

/** Soft paper with an emerald accent. Plus Jakarta Sans. */
export const light = defineTheme({
  name: 'light',
  variables: {
    '--rs-bg': '#f7f7f4',
    '--rs-fg': '#1a1c1b',
    '--rs-accent': '#0b8a62',
    '--rs-font-heading': '"Plus Jakarta Sans", system-ui, sans-serif',
    '--rs-font-body': '"Plus Jakarta Sans", system-ui, sans-serif',
    '--rs-font-code': '"JetBrains Mono", ui-monospace, monospace',
    ...scale,
    '--rs-heading-weight': '800',
    '--rs-heading-tracking': '-0.035em',
    '--rs-radius': '16px',
    '--rs-code-bg': '#ecece6',
    '--rs-highlight-bg': 'rgba(11, 138, 98, 0.13)',
    '--rs-fragment-transition': 'all 0.3s ease',
    '--rs-muted': '#5c625f',
    '--rs-border': '#dadbd4',
    '--rs-shadow': '0 18px 40px -24px rgba(26, 28, 27, 0.25)',
  },
  styles: slideStyles('family=Plus+Jakarta+Sans:wght@400..800&family=JetBrains+Mono:wght@400..600'),
})
