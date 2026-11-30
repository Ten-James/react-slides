import { defineTheme } from '@react-slides/themes'

const fonts = {
  '--rs-heading-weight': '800',
  '--rs-heading-tracking': '-0.035em',
  '--rs-font-heading': '"Bricolage Grotesque Variable", "Geist Variable", system-ui, sans-serif',
  '--rs-font-body': '"Geist Variable", system-ui, sans-serif',
  '--rs-font-code': '"Geist Mono Variable", ui-monospace, monospace',
}

/** The dark deck shown in the landing hero. Sized for a 1600x1000 canvas. */
export const heroTheme = defineTheme({
  name: 'docs-hero',
  variables: {
    ...fonts,
    '--rs-bg': '#151515',
    '--rs-fg': '#f3f3ee',
    '--rs-accent': '#ff5b2e',
    '--rs-muted': '#9b9b96',
    '--rs-border': '#2c2c2c',
    '--rs-code-bg': '#0b0b0b',
    '--rs-highlight-bg': 'rgba(255, 91, 46, 0.18)',
    '--rs-font-size-h1': '8.5rem',
    '--rs-font-size-h2': '4.6rem',
    '--rs-font-size-h3': '2.6rem',
    '--rs-font-size-body': '2.3rem',
    '--rs-font-size-code': '1.75rem',
    '--rs-spacing-slide': '6rem',
    '--rs-radius': '22px',
  },
})

/** Light paper slide used by the step playground. */
export const paperTheme = defineTheme({
  name: 'docs-paper',
  variables: {
    ...fonts,
    '--rs-bg': '#fbfbfa',
    '--rs-fg': '#161616',
    '--rs-accent': '#ff5b2e',
    '--rs-muted': '#66666d',
    '--rs-border': '#e2e2de',
    '--rs-code-bg': '#f0f0ec',
    '--rs-highlight-bg': 'rgba(255, 91, 46, 0.14)',
    '--rs-font-size-h1': '6rem',
    '--rs-font-size-h2': '4.4rem',
    '--rs-font-size-body': '2.6rem',
    '--rs-spacing-slide': '6rem',
    '--rs-radius': '18px',
  },
})
