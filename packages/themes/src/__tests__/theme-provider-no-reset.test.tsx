import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { ThemeProvider } from '../ThemeProvider.js'
import { dark } from '../themes/dark.js'

// Separate file: React keeps hoisted styles for the lifetime of a document,
// so this needs a document where no provider injected the reset yet.
describe('ThemeProvider reset={false}', () => {
  it('does not inject the reset', () => {
    const { container } = render(
      <ThemeProvider theme={dark} reset={false}>
        <p>A</p>
      </ThemeProvider>,
    )

    expect(document.head.querySelector('style')).toBeNull()
    expect(container.querySelector('[data-theme="dark"]')).not.toBeNull()
  })
})
