import { beforeEach, describe, it, expect, vi } from 'vitest'
import { act, render } from '@testing-library/react'
import mermaid from 'mermaid'
import { DiagramStepper, Presentation, Slide, usePresentation } from '@react-slides/core'
import type { DiagramStep } from '@react-slides/core'
import { MermaidAdapter } from '../MermaidAdapter.js'

// jsdom can't lay out real Mermaid charts; return SVG shaped like a flowchart.
vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn(async (id: string) => ({
      diagramType: 'flowchart',
      svg: `<svg id="${id}"><g id="flowchart-A-0" class="node"></g><g id="flowchart-B-1" class="node"></g></svg>`,
    })),
  },
}))

// jsdom has no CSS.escape, which the adapter uses to look up Mermaid node ids
globalThis.CSS ??= { escape: (value: string) => value.replace(/[^\w-]/g, '\\$&') } as typeof CSS

const chart = 'graph LR\n  A --> B'
const steps: DiagramStep[] = [{ show: ['a'] }, { show: ['b'] }]

async function renderDeck(ui: React.ReactElement) {
  let next: (() => void) | undefined
  const controls = [
    { name: 'test', setup: (actions: { next(): void }) => void (next = actions.next) },
  ]
  const result = render(<Presentation controls={controls}>{ui}</Presentation>)
  await act(async () => {})
  return { ...result, next: () => act(async () => next?.()) }
}

function regionVisibility(container: HTMLElement) {
  return Object.fromEntries(
    [...container.querySelectorAll('[data-region]')].map((el) => [
      el.getAttribute('data-region'),
      el.getAttribute('data-region-visible'),
    ]),
  )
}

// Re-renders on every step and passes fresh inline objects, like a slides
// component that reads presentation state.
function StepAwareChart() {
  const { stepIndex } = usePresentation()
  return (
    <DiagramStepper steps={steps}>
      <MermaidAdapter
        chart={chart}
        regionMap={{ A: 'a', B: 'b' }}
        config={{ theme: 'dark' }}
        className={`step-${stepIndex}`}
      />
    </DiagramStepper>
  )
}

beforeEach(() => {
  vi.mocked(mermaid.render).mockClear()
})

describe('MermaidAdapter', () => {
  it('renders the whole chart without a DiagramStepper', async () => {
    const { container } = render(<MermaidAdapter chart={chart} regionMap={{ A: 'a' }} />)
    await act(async () => {})

    expect(container.querySelector('svg')).not.toBeNull()
    expect(container.querySelector('[data-region]')).toBeNull()
  })

  it('reveals regions step by step without re-rendering the chart', async () => {
    const { container, next } = await renderDeck(
      <Slide>
        <StepAwareChart />
      </Slide>,
    )

    expect(regionVisibility(container)).toEqual({ a: 'false', b: 'false' })

    await next()
    expect(regionVisibility(container)).toEqual({ a: 'true', b: 'false' })
    await next()
    expect(regionVisibility(container)).toEqual({ a: 'true', b: 'true' })

    expect(mermaid.render).toHaveBeenCalledTimes(1)
  })

  it('applies the current step when a render finishes after a step change', async () => {
    let finishRender: (() => void) | undefined
    vi.mocked(mermaid.render).mockImplementationOnce(
      (id) =>
        new Promise((resolve) => {
          finishRender = () =>
            resolve({
              diagramType: 'flowchart',
              svg: `<svg id="${id}"><g id="flowchart-A-0" class="node"></g><g id="flowchart-B-1" class="node"></g></svg>`,
            })
        }),
    )

    const { container, next } = await renderDeck(
      <Slide>
        <StepAwareChart />
      </Slide>,
    )
    await next()
    await act(async () => finishRender?.())

    expect(regionVisibility(container)).toEqual({ a: 'true', b: 'false' })
  })

  it('logs and clears the chart when Mermaid fails to render', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(mermaid.render).mockRejectedValueOnce(new Error('Parse error'))

    const { container } = render(<MermaidAdapter chart="not a chart" />)
    await act(async () => {})

    expect(container.firstElementChild?.innerHTML).toBe('')
    expect(consoleError).toHaveBeenCalledWith(
      '[MermaidAdapter] Failed to render Mermaid chart:',
      expect.any(Error),
    )
    consoleError.mockRestore()
  })

  it('re-renders when the chart changes', async () => {
    const { rerender } = render(<MermaidAdapter chart={chart} />)
    await act(async () => {})
    rerender(<MermaidAdapter chart={`${chart}\n  B --> C`} />)
    await act(async () => {})

    expect(mermaid.render).toHaveBeenCalledTimes(2)
  })
})
