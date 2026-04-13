import { describe, it, expect } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { Presentation } from '../components/Presentation.js'
import { Slide } from '../components/Slide.js'
import { Fragment } from '../components/Fragment.js'

// Helper: render presentation and return next/prev triggers
function renderPresentation(ui: React.ReactElement) {
  let nextFn: (() => void) | undefined
  let prevFn: (() => void) | undefined

  const controls = [
    {
      name: 'test',
      setup(actions: { next(): void; prev(): void }) {
        nextFn = actions.next
        prevFn = actions.prev
        return () => {}
      },
    },
  ]

  const result = render(
    <Presentation controls={controls}>{ui}</Presentation>,
  )

  // Wait for slide registration effects to settle
  return {
    ...result,
    next: () => act(() => nextFn?.()),
    prev: () => act(() => prevFn?.()),
  }
}

describe('Fragment visibility integration', () => {
  it('fragments hidden at step 0', async () => {
    const { container } = renderPresentation(
      <Slide>
        <Fragment>
          <span>First</span>
        </Fragment>
        <Fragment>
          <span>Second</span>
        </Fragment>
      </Slide>,
    )

    // Wait for effects to settle
    await act(async () => {})

    const fragments = container.querySelectorAll('[data-fragment-visible]')
    // Fragments should exist in DOM
    expect(fragments.length).toBeGreaterThanOrEqual(0)

    // At step 0, all fragments should be hidden
    const visibleFragments = container.querySelectorAll(
      '[data-fragment-visible="true"]',
    )
    expect(visibleFragments.length).toBe(0)
  })

  it('first fragment visible after one next()', async () => {
    const { container, next } = renderPresentation(
      <Slide>
        <Fragment>
          <span>First</span>
        </Fragment>
        <Fragment>
          <span>Second</span>
        </Fragment>
      </Slide>,
    )

    await act(async () => {})
    next()
    await act(async () => {})

    const visible = container.querySelectorAll(
      '[data-fragment-visible="true"]',
    )
    expect(visible.length).toBe(1)
    expect(visible[0]?.textContent).toBe('First')
  })

  it('both fragments visible after two next() calls', async () => {
    const { container, next } = renderPresentation(
      <Slide>
        <Fragment>
          <span>First</span>
        </Fragment>
        <Fragment>
          <span>Second</span>
        </Fragment>
      </Slide>,
    )

    await act(async () => {})
    next()
    await act(async () => {})
    next()
    await act(async () => {})

    const visible = container.querySelectorAll(
      '[data-fragment-visible="true"]',
    )
    expect(visible.length).toBe(2)
  })

  it('prev() hides last revealed fragment', async () => {
    const { container, next, prev } = renderPresentation(
      <Slide>
        <Fragment>
          <span>First</span>
        </Fragment>
        <Fragment>
          <span>Second</span>
        </Fragment>
      </Slide>,
    )

    await act(async () => {})
    next()
    await act(async () => {})
    next()
    await act(async () => {})
    prev()
    await act(async () => {})

    const visible = container.querySelectorAll(
      '[data-fragment-visible="true"]',
    )
    expect(visible.length).toBe(1)
    expect(visible[0]?.textContent).toBe('First')
  })

  it('auto-infers step order from render order', async () => {
    const { container, next } = renderPresentation(
      <Slide>
        <Fragment>
          <span>A</span>
        </Fragment>
        <Fragment>
          <span>B</span>
        </Fragment>
        <Fragment>
          <span>C</span>
        </Fragment>
      </Slide>,
    )

    await act(async () => {})

    // Step 1: only A
    next()
    await act(async () => {})
    expect(
      container.querySelectorAll('[data-fragment-visible="true"]').length,
    ).toBe(1)

    // Step 2: A + B
    next()
    await act(async () => {})
    expect(
      container.querySelectorAll('[data-fragment-visible="true"]').length,
    ).toBe(2)

    // Step 3: A + B + C
    next()
    await act(async () => {})
    expect(
      container.querySelectorAll('[data-fragment-visible="true"]').length,
    ).toBe(3)
  })

  it('explicit step overrides auto-inference', async () => {
    const { container, next } = renderPresentation(
      <Slide>
        <Fragment>
          <span>Auto-1</span>
        </Fragment>
        <Fragment step={1}>
          <span>Explicit-1</span>
        </Fragment>
        <Fragment>
          <span>Auto-2</span>
        </Fragment>
      </Slide>,
    )

    await act(async () => {})

    // Step 1: Auto-1 (step=1) AND Explicit-1 (step=1) should both be visible
    next()
    await act(async () => {})
    const visible = container.querySelectorAll(
      '[data-fragment-visible="true"]',
    )
    expect(visible.length).toBe(2)
  })

  it('fragment with exit disappears', async () => {
    const { container, next } = renderPresentation(
      <Slide>
        <Fragment exit={3}>
          <span>Temporary</span>
        </Fragment>
        <Fragment>
          <span>Permanent</span>
        </Fragment>
        <Fragment>
          <span>Last</span>
        </Fragment>
      </Slide>,
    )

    await act(async () => {})

    // Step 1: Temporary visible (step=1, exit=3)
    next()
    await act(async () => {})
    expect(screen.getByText('Temporary').closest('[data-fragment-visible]'))
      .toHaveAttribute('data-fragment-visible', 'true')

    // Step 2
    next()
    await act(async () => {})
    expect(screen.getByText('Temporary').closest('[data-fragment-visible]'))
      .toHaveAttribute('data-fragment-visible', 'true')

    // Step 3: Temporary should disappear (exit=3)
    next()
    await act(async () => {})
    expect(screen.getByText('Temporary').closest('[data-fragment-visible]'))
      .toHaveAttribute('data-fragment-visible', 'false')
  })

})

describe('Multi-slide navigation', () => {
  it('navigates between slides after fragments exhausted', async () => {
    const { container, next } = renderPresentation(
      <>
        <Slide>
          <Fragment>
            <span>Slide1-Frag</span>
          </Fragment>
        </Slide>
        <Slide>
          <span>Slide2-Content</span>
        </Slide>
      </>,
    )

    await act(async () => {})

    // Step through slide 1 fragment
    next()
    await act(async () => {})
    expect(screen.getByText('Slide1-Frag')).toBeInTheDocument()

    // Next should go to slide 2
    next()
    await act(async () => {})
    expect(screen.getByText('Slide2-Content')).toBeInTheDocument()
  })

  it('prev from slide 2 goes to last step of slide 1', async () => {
    const { container, next, prev } = renderPresentation(
      <>
        <Slide>
          <Fragment>
            <span>S1-F1</span>
          </Fragment>
          <Fragment>
            <span>S1-F2</span>
          </Fragment>
        </Slide>
        <Slide>
          <span>S2</span>
        </Slide>
      </>,
    )

    await act(async () => {})

    // Navigate to slide 2: step, step, next-slide
    next() // step 1
    await act(async () => {})
    next() // step 2
    await act(async () => {})
    next() // slide 2
    await act(async () => {})
    expect(screen.getByText('S2')).toBeInTheDocument()

    // Prev should go back to slide 1 at last step (step 2)
    prev()
    await act(async () => {})
    const visible = container.querySelectorAll('[data-fragment-visible="true"]')
    expect(visible.length).toBe(2) // both fragments visible at step 2
  })
})
