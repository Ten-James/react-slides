import { describe, it, expect } from 'vitest'
import { render, waitFor } from '@testing-library/react'
import { CodeStepper, Presentation, Slide } from '@react-slides/core'
import type { CodeStep } from '@react-slides/core'
import { useShikiHighlighter } from '../use-shiki-highlighter.js'

const code = ['const a = 1', 'const b = 2', 'const c = 3', '', 'const e = 5'].join('\n')

function Deck({ steps }: { steps: CodeStep[] }) {
  const Highlighter = useShikiHighlighter({ langs: ['ts'] })
  return (
    <Presentation startAt={{ slide: 0, step: 1 }}>
      <Slide>
        <CodeStepper language="ts" highlighter={Highlighter} steps={steps}>
          {code}
        </CodeStepper>
      </Slide>
    </Presentation>
  )
}

async function renderLines(steps: CodeStep[]) {
  const { container } = render(<Deck steps={steps} />)
  // Shiki loads asynchronously; highlighted lines replace an empty <pre>.
  await waitFor(() => expect(container.querySelector('[data-line]')).not.toBeNull(), {
    timeout: 20_000,
  })
  return [...container.querySelectorAll('[data-line]')].map((el) => ({
    number: Number(el.getAttribute('data-line')),
    text: el.textContent,
    highlighted: el.getAttribute('data-highlighted') === 'true',
    dimmed: el.getAttribute('data-dimmed') === 'true',
  }))
}

describe('useShikiHighlighter', () => {
  it('renders a range that starts after line 1', { timeout: 30_000 }, async () => {
    const lines = await renderLines([{ lines: [3, 5] }])

    expect(lines.map(({ number, text }) => [number, text])).toEqual([
      [3, 'const c = 3'],
      [4, '\n'],
      [5, 'const e = 5'],
    ])
  })

  it('keeps highlight metadata on the absolute line numbers', { timeout: 30_000 }, async () => {
    const lines = await renderLines([{ lines: [2, 3], highlight: [3] }])

    expect(lines).toEqual([
      { number: 2, text: 'const b = 2', highlighted: false, dimmed: true },
      { number: 3, text: 'const c = 3', highlighted: true, dimmed: false },
    ])
  })

  it('renders blank lines as a line break so they keep their height', { timeout: 30_000 }, async () => {
    const lines = await renderLines([{ lines: [1, 5] }])

    expect(lines.map(({ text }) => text)).toEqual([
      'const a = 1',
      'const b = 2',
      'const c = 3',
      '\n',
      'const e = 5',
    ])
  })
})
