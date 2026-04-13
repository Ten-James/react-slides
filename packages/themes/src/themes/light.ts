import { defineTheme } from '../define-theme.js'

export const light = defineTheme({
  name: 'light',
  variables: {
    '--rs-bg': '#fafaf9',
    '--rs-fg': '#292524',
    '--rs-accent': '#d97706',
    '--rs-font-heading': '"Source Sans 3", system-ui, sans-serif',
    '--rs-font-body': '"Source Sans 3", system-ui, sans-serif',
    '--rs-font-code': '"JetBrains Mono", "Fira Code", monospace',
    '--rs-font-size-h1': '3.5rem',
    '--rs-font-size-h2': '2.5rem',
    '--rs-font-size-h3': '1.75rem',
    '--rs-font-size-body': '1.5rem',
    '--rs-font-size-code': '1rem',
    '--rs-spacing-slide': '4rem',
    '--rs-radius': '6px',
    '--rs-code-bg': '#f5f5f4',
    '--rs-highlight-bg': 'rgba(217, 119, 6, 0.12)',
    '--rs-fragment-transition': 'all 0.3s ease',
    '--rs-muted': '#78716c',
    '--rs-border': '#d6d3d1',
    '--rs-shadow': '0 1px 3px rgba(0, 0, 0, 0.06)',
  },
  styles: `
    @import url('https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&display=swap');
  `,
})
