import { describe, it, expect } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { useState } from 'react'
import { Presentation } from '../components/Presentation.js'
import { Slide } from '../components/Slide.js'
import { Fragment } from '../components/Fragment.js'
import { CodeStepper } from '../components/CodeStepper.js'
import { CodeDiff } from '../components/CodeDiff.js'
import { DiagramStepper } from '../components/DiagramStepper.js'
import { DiagramRegion } from '../components/DiagramRegion.js'
import type { DiagramStep } from '../types.js'

async function renderPresentation(ui: React.ReactElement) {
  let actions: { next(): void; prev(): void } | undefined
  const controls = [
    {
      name: 'test',
      setup(a: { next(): void; prev(): void }) {
        actions = a
      },
    },
  ]

  const result = render(<Presentation controls={controls}>{ui}</Presentation>)
  await act(async () => {})

  const position = () => {
    const el = result.container.querySelector('[data-presentation]')
    return [
      Number(el?.getAttribute('data-slide-index')),
      Number(el?.getAttribute('data-step-index')),
    ]
  }
  return {
    ...result,
    position,
    next: async () => {
      await act(async () => actions?.next())
    },
    prev: async () => {
      await act(async () => actions?.prev())
    },
  }
}

const diagramSteps: DiagramStep[] = [
  { show: ['client'] },
  { show: ['api'] },
  { show: ['db'], highlight: ['db'] },
]

function Diagram({ steps = diagramSteps }: { steps?: DiagramStep[] }) {
  return (
    <DiagramStepper steps={steps}>
      <svg>
        <DiagramRegion id="client">
          <rect />
        </DiagramRegion>
        <DiagramRegion id="api">
          <rect />
        </DiagramRegion>
        <DiagramRegion id="db">
          <rect />
        </DiagramRegion>
      </svg>
    </DiagramStepper>
  )
}

function visibleRegions(container: HTMLElement) {
  return [...container.querySelectorAll('[data-region-visible="true"]')].map((el) =>
    el.getAttribute('data-region'),
  )
}

describe('steppers register their steps with the slide', () => {
  it('DiagramStepper advances through its steps without <Slide steps>', async () => {
    const { container, next, prev, position } = await renderPresentation(
      <>
        <Slide>
          <Diagram />
        </Slide>
        <Slide>
          <p>Next slide</p>
        </Slide>
      </>,
    )

    expect(visibleRegions(container)).toEqual([])

    await next()
    expect(visibleRegions(container)).toEqual(['client'])
    await next()
    expect(visibleRegions(container)).toEqual(['client', 'api'])
    await next()
    expect(visibleRegions(container)).toEqual(['client', 'api', 'db'])
    expect(position()).toEqual([0, 3])

    await next()
    expect(position()).toEqual([1, 0])
    expect(screen.getByText('Next slide')).toBeInTheDocument()

    // Back from the next slide lands on the diagram's last step
    await prev()
    expect(position()).toEqual([0, 3])
    expect(visibleRegions(container)).toEqual(['client', 'api', 'db'])
  })

  it('CodeStepper advances through its steps without <Slide steps>', async () => {
    const { next, position } = await renderPresentation(
      <>
        <Slide>
          <CodeStepper steps={[{ lines: [1, 1] }, { lines: [1, 2] }]}>{'one\ntwo'}</CodeStepper>
        </Slide>
        <Slide>
          <p>Next slide</p>
        </Slide>
      </>,
    )

    await next()
    await next()
    expect(position()).toEqual([0, 2])
    expect(screen.getByText(/one\s+two/)).toBeInTheDocument()

    await next()
    expect(position()).toEqual([1, 0])
  })

  it('CodeDiff advances through its snapshots without <Slide steps>', async () => {
    const { next, position } = await renderPresentation(
      <>
        <Slide>
          <CodeDiff steps={[{ code: 'v1' }, { code: 'v2' }, { code: 'v3' }]} />
        </Slide>
        <Slide>
          <p>Next slide</p>
        </Slide>
      </>,
    )

    await next()
    await next()
    await next()
    expect(position()).toEqual([0, 3])
    expect(screen.getByText('v3')).toBeInTheDocument()

    await next()
    expect(position()).toEqual([1, 0])
  })

  it('uses the larger of fragment and stepper step counts', async () => {
    const { next, position } = await renderPresentation(
      <>
        <Slide>
          <Fragment>
            <p>Intro</p>
          </Fragment>
          <Diagram />
        </Slide>
        <Slide>
          <p>Next slide</p>
        </Slide>
      </>,
    )

    await next()
    await next()
    await next()
    expect(position()).toEqual([0, 3])
    await next()
    expect(position()).toEqual([1, 0])
  })

  it('an explicit <Slide steps> still wins', async () => {
    const { next, position } = await renderPresentation(
      <>
        <Slide steps={1}>
          <Diagram />
        </Slide>
        <Slide>
          <p>Next slide</p>
        </Slide>
      </>,
    )

    await next()
    expect(position()).toEqual([0, 1])
    await next()
    expect(position()).toEqual([1, 0])
  })

  it('follows a steps array that changes without the slide re-rendering', async () => {
    let addStep: (() => void) | undefined
    function GrowingDiagram() {
      const [steps, setSteps] = useState<DiagramStep[]>([{ show: ['client'] }])
      addStep = () => setSteps((s) => [...s, { show: ['api'] }])
      return <Diagram steps={steps} />
    }

    const { next, position } = await renderPresentation(
      <>
        <Slide>
          <GrowingDiagram />
        </Slide>
        <Slide>
          <p>Next slide</p>
        </Slide>
      </>,
    )

    await next()
    expect(position()).toEqual([0, 1])

    // Grow the diagram while on its last step: the next press stays on the slide
    await act(async () => addStep?.())
    await next()
    expect(position()).toEqual([0, 2])
    await next()
    expect(position()).toEqual([1, 0])
  })
})
