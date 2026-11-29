// Shared building blocks for the built-in themes.

/** Type scale and spacing tuned for the viewer's native 1920x1080 canvas. */
export const scale = {
  '--rs-font-size-h1': '5.5rem',
  '--rs-font-size-h2': '3.75rem',
  '--rs-font-size-h3': '2.5rem',
  '--rs-font-size-body': '2rem',
  '--rs-font-size-code': '1.5rem',
  '--rs-spacing-slide': '6rem',
} as const

/**
 * Typography and detail styling shared by every built-in theme, plus the
 * theme's font import. Everything reads CSS variables (never the theme name),
 * so a theme made with `{ ...dark, name: 'mine' }` keeps the same look.
 * Selectors are wrapped in :where() so your own styles always win.
 *
 * Optional variables:
 *   --rs-heading-weight, --rs-heading-tracking
 *   --rs-heading-prefix, --rs-subheading-prefix  (strings, e.g. "'> '")
 *   --rs-heading-cursor                          (string, blinks after h1)
 */
export function slideStyles(fonts: string): string {
  const s = ':where([data-theme] [data-slide])'
  return `@import url('https://fonts.googleapis.com/css2?${fonts}&display=swap');

${s} :where(h1, h2) {
  font-weight: var(--rs-heading-weight, 700);
  letter-spacing: var(--rs-heading-tracking, -0.02em);
  text-wrap: balance;
}
${s} h1 { line-height: 1.02; }
${s} h2 { line-height: 1.08; }
${s} h3 {
  font-weight: min(var(--rs-heading-weight, 700), 650);
  letter-spacing: -0.015em;
  line-height: 1.15;
}
${s} :where(p, li) { line-height: 1.45; text-wrap: pretty; }
${s} strong { color: var(--rs-accent); }
${s} ul > li::marker { color: var(--rs-accent); }
${s} ol > li::marker { color: var(--rs-muted); font-variant-numeric: tabular-nums; }
${s} :not(pre) > code {
  padding: 0.08em 0.38em;
  border: 1px solid var(--rs-border);
  border-radius: calc(var(--rs-radius) * 0.5);
  background: var(--rs-code-bg);
  font-size: 0.84em;
}
${s} mark {
  background: var(--rs-highlight-bg);
  box-shadow: inset 0 -0.12em 0 var(--rs-accent);
  color: inherit;
}
${s} pre {
  border: 1px solid var(--rs-border);
  border-radius: var(--rs-radius);
  box-shadow: var(--rs-shadow);
}
${s} [data-region-highlighted='true'] :where(rect, circle, ellipse, polygon, path) {
  stroke: var(--rs-accent);
  stroke-width: 4px;
}
${s} h1::before { content: var(--rs-heading-prefix, none); color: var(--rs-accent); }
${s} h2::before { content: var(--rs-subheading-prefix, none); color: var(--rs-muted); }
${s} h1::after {
  content: var(--rs-heading-cursor, none);
  color: var(--rs-accent);
  animation: rs-cursor-blink 1.1s steps(1) infinite;
}
@keyframes rs-cursor-blink { 50% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  ${s} h1::after { animation: none; }
}
`
}
