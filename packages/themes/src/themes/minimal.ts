import { defineTheme } from '../define-theme.js'
import { scale, slideStyles } from './shared.js'

/** Swiss-style white, near-black type, one electric blue. Archivo. */
export const minimal = defineTheme({
  name: 'minimal',
  variables: {
    '--rs-bg': '#fdfdfc',
    '--rs-fg': '#0c0c0c',
    '--rs-accent': '#2d5bff',
    '--rs-font-heading': '"Archivo", system-ui, sans-serif',
    '--rs-font-body': '"Archivo", system-ui, sans-serif',
    '--rs-font-code': '"Geist Mono", ui-monospace, monospace',
    ...scale,
    '--rs-heading-weight': '650',
    '--rs-heading-tracking': '-0.045em',
    '--rs-radius': '4px',
    '--rs-code-bg': '#f3f3f1',
    '--rs-highlight-bg': 'rgba(45, 91, 255, 0.1)',
    '--rs-fragment-transition': 'all 0.3s ease',
    '--rs-muted': '#6b6b6b',
    '--rs-border': '#e4e4e0',
    '--rs-shadow': 'none',
  },
  styles: slideStyles('family=Archivo:wght@400..800&family=Geist+Mono:wght@400..600'),
})
