// Writes dist/reset.css (the `@react-slides/themes/reset.css` export) from the
// compiled reset module, so the stylesheet and <ThemeProvider> share one source.
import { writeFileSync } from 'node:fs'
import { resetCss } from '../dist/reset.js'

writeFileSync(new URL('../dist/reset.css', import.meta.url), resetCss)
