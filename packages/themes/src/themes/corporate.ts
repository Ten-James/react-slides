import { defineTheme } from '../define-theme.js'
import { scale, slideStyles } from './shared.js'

/** Deep navy on cool white with a confident blue. IBM Plex. */
export const corporate = defineTheme({
  name: 'corporate',
  variables: {
    '--rs-bg': '#fbfcfe',
    '--rs-fg': '#0e1a33',
    '--rs-accent': '#2459d8',
    '--rs-font-heading': '"IBM Plex Sans", system-ui, sans-serif',
    '--rs-font-body': '"IBM Plex Sans", system-ui, sans-serif',
    '--rs-font-code': '"IBM Plex Mono", ui-monospace, monospace',
    ...scale,
    '--rs-heading-weight': '600',
    '--rs-heading-tracking': '-0.02em',
    '--rs-radius': '10px',
    '--rs-code-bg': '#eef2f8',
    '--rs-highlight-bg': 'rgba(36, 89, 216, 0.1)',
    '--rs-fragment-transition': 'all 0.25s ease',
    '--rs-muted': '#5a6478',
    '--rs-border': '#dde3ee',
    '--rs-shadow': '0 12px 32px -20px rgba(14, 26, 51, 0.3)',
  },
  styles: slideStyles('family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500'),
})
