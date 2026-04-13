import { defineTheme } from '../define-theme.js'

export const corporate = defineTheme({
  name: 'corporate',
  variables: {
    '--rs-bg': '#ffffff',
    '--rs-fg': '#374151',
    '--rs-accent': '#1e40af',
    '--rs-font-heading': '"Inter", system-ui, sans-serif',
    '--rs-font-body': '"Inter", system-ui, sans-serif',
    '--rs-font-code': '"JetBrains Mono", "Fira Code", monospace',
    '--rs-font-size-h1': '3rem',
    '--rs-font-size-h2': '2.25rem',
    '--rs-font-size-h3': '1.5rem',
    '--rs-font-size-body': '1.375rem',
    '--rs-font-size-code': '0.95rem',
    '--rs-spacing-slide': '3.5rem',
    '--rs-radius': '4px',
    '--rs-code-bg': '#f3f4f6',
    '--rs-highlight-bg': 'rgba(30, 64, 175, 0.08)',
    '--rs-fragment-transition': 'all 0.25s ease',
    '--rs-muted': '#6b7280',
    '--rs-border': '#d1d5db',
    '--rs-shadow': '0 1px 2px rgba(0, 0, 0, 0.05)',
  },
  styles: `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  `,
})
