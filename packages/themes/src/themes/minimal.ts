import { defineTheme } from '../define-theme.js'

export const minimal = defineTheme({
  name: 'minimal',
  variables: {
    '--rs-bg': '#ffffff',
    '--rs-fg': '#1a1a1a',
    '--rs-accent': '#2563eb',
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
    '--rs-code-bg': '#f4f4f5',
    '--rs-highlight-bg': 'rgba(37, 99, 235, 0.1)',
    '--rs-fragment-transition': 'all 0.3s ease',
    '--rs-muted': '#71717a',
    '--rs-border': '#e4e4e7',
    '--rs-shadow': '0 1px 3px rgba(0, 0, 0, 0.08)',
  },
  styles: `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  `,
})
