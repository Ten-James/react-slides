import { defineTheme } from '../define-theme.js'
import { scale, slideStyles } from './shared.js'

/** Near-black ink with a warm amber accent. Bricolage Grotesque + Geist. */
export const dark = defineTheme({
  name: 'dark',
  variables: {
    '--rs-bg': '#111216',
    '--rs-fg': '#ededf0',
    '--rs-accent': '#ffb547',
    '--rs-font-heading': '"Bricolage Grotesque", "Geist", system-ui, sans-serif',
    '--rs-font-body': '"Geist", system-ui, sans-serif',
    '--rs-font-code': '"Geist Mono", "JetBrains Mono", ui-monospace, monospace',
    ...scale,
    '--rs-heading-weight': '780',
    '--rs-heading-tracking': '-0.035em',
    '--rs-radius': '14px',
    '--rs-code-bg': '#1a1b21',
    '--rs-highlight-bg': 'rgba(255, 181, 71, 0.16)',
    '--rs-fragment-transition': 'all 0.3s ease',
    '--rs-muted': '#9b9ca6',
    '--rs-border': '#2a2b33',
    '--rs-shadow': '0 24px 48px -24px rgba(0, 0, 0, 0.6)',
  },
  styles: slideStyles('family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Geist:wght@400..700&family=Geist+Mono:wght@400..600'),
})
