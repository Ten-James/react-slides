import { defineTheme } from '../define-theme.js'

export const hacker = defineTheme({
  name: 'hacker',
  variables: {
    '--rs-bg': '#0a0a0a',
    '--rs-fg': '#00ff41',
    '--rs-accent': '#00ff41',
    '--rs-font-heading': '"JetBrains Mono", "Fira Code", monospace',
    '--rs-font-body': '"JetBrains Mono", "Fira Code", monospace',
    '--rs-font-code': '"JetBrains Mono", "Fira Code", monospace',
    '--rs-font-size-h1': '3rem',
    '--rs-font-size-h2': '2.25rem',
    '--rs-font-size-h3': '1.5rem',
    '--rs-font-size-body': '1.25rem',
    '--rs-font-size-code': '1rem',
    '--rs-spacing-slide': '3rem',
    '--rs-radius': '0px',
    '--rs-code-bg': '#111111',
    '--rs-highlight-bg': 'rgba(0, 255, 65, 0.1)',
    '--rs-fragment-transition': 'all 0.2s ease',
    '--rs-muted': '#00cc33',
    '--rs-border': '#1a3a1a',
    '--rs-shadow': '0 0 8px rgba(0, 255, 65, 0.15)',
  },
  styles: `
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap');
  `,
})
