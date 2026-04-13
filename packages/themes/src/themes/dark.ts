import { defineTheme } from '../define-theme.js'

export const dark = defineTheme({
  name: 'dark',
  variables: {
    '--rs-bg': '#0f0f0f',
    '--rs-fg': '#f5f5f5',
    '--rs-accent': '#38bdf8',
    '--rs-font-heading': '"Inter", system-ui, sans-serif',
    '--rs-font-body': '"Inter", system-ui, sans-serif',
    '--rs-font-code': '"JetBrains Mono", "Fira Code", monospace',
    '--rs-font-size-h1': '3.5rem',
    '--rs-font-size-h2': '2.5rem',
    '--rs-font-size-h3': '1.75rem',
    '--rs-font-size-body': '1.5rem',
    '--rs-font-size-code': '1rem',
    '--rs-spacing-slide': '4rem',
    '--rs-radius': '8px',
    '--rs-code-bg': '#1c1c1c',
    '--rs-highlight-bg': 'rgba(56, 189, 248, 0.15)',
    '--rs-fragment-transition': 'all 0.3s ease',
    '--rs-muted': '#a1a1aa',
    '--rs-border': '#2e2e2e',
    '--rs-shadow': '0 1px 3px rgba(0, 0, 0, 0.4)',
  },
  styles: `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  `,
})
