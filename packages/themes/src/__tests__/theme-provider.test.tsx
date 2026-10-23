import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { ThemeProvider } from '../ThemeProvider.js'
import { dark } from '../themes/dark.js'
import { resetCss } from '../reset.js'

function resetStyles() {
  return [...document.head.querySelectorAll('style[data-precedence]')].filter(
    (el) => el.textContent === resetCss,
  )
}

describe('ThemeProvider reset', () => {
  it('injects the reset once, before stylesheets already in <head>', () => {
    const userCss = document.createElement('link')
    userCss.rel = 'stylesheet'
    userCss.href = '/theme.css'
    document.head.append(userCss)

    render(
      <>
        <ThemeProvider theme={dark}>
          <p>A</p>
        </ThemeProvider>
        <ThemeProvider theme={dark}>
          <p>B</p>
        </ThemeProvider>
      </>,
    )

    const styles = resetStyles()
    expect(styles).toHaveLength(1)
    // Earlier in the document, so user rules of equal specificity win
    expect(
      styles[0]!.compareDocumentPosition(userCss) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('keeps the slide scope out of selector specificity', () => {
    // Every [data-slide] / [data-theme] selector is wrapped in :where(), so
    // user selectors such as `.my-slide h2` or `ul.clean` win.
    const rules = resetCss.replace(/\/\*[\s\S]*?\*\//g, '')
    expect(rules).toContain(':where([data-slide]) h2')
    expect(rules).not.toMatch(/(^|[^(])\[data-(slide|theme|fragment)\]/m)
  })
})
