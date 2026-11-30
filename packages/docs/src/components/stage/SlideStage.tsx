import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import type { ControlAdapter, NavigationActions, Plugin, NavigationEvent } from '@react-slides/core'

export interface SlideStageProps {
  /** Native slide size; the stage scales it to the available width. */
  width: number
  height: number
  label: string
  children: ReactNode
  className?: string
  onKey?: (direction: 'next' | 'prev') => void
}

/**
 * Renders slides at a fixed native size and scales them to fit the
 * container width. Keyboard navigation only applies while the stage has
 * focus, so several decks can live on one page.
 */
export function SlideStage({ width, height, label, children, className, onKey }: SlideStageProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setScale(el.clientWidth / width)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])

  const handleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!onKey) return
    if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].includes(e.key)) {
      e.preventDefault()
      onKey('next')
    } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
      e.preventDefault()
      onKey('prev')
    }
  }

  const canvas: CSSProperties = {
    width: `${String(width)}px`,
    height: `${String(height)}px`,
    transform: `scale(${String(scale)})`,
    opacity: scale > 0 ? 1 : 0,
  }

  return (
    <div
      ref={ref}
      className={['rs-stage', 'not-prose', className].filter(Boolean).join(' ')}
      style={{ aspectRatio: `${String(width)} / ${String(height)}` }}
      role="region"
      aria-roledescription="slide deck"
      aria-label={label}
      tabIndex={onKey ? 0 : undefined}
      onKeyDown={handleKey}
    >
      <div className="rs-stage-canvas" style={canvas}>
        {children}
      </div>
    </div>
  )
}

export interface DeckPosition {
  slideIndex: number
  stepIndex: number
}

/**
 * Bridges a <Presentation> to outside UI: returns the plugin to pass in,
 * the current position, and navigation helpers.
 */
export function useDeck() {
  const actionsRef = useRef<NavigationActions | null>(null)
  const [position, setPosition] = useState<DeckPosition>({ slideIndex: 0, stepIndex: 0 })

  const plugins = useMemo<Plugin[]>(
    () => [
      {
        name: 'docs-deck-bridge',
        setup(ctx) {
          const adapter: ControlAdapter = {
            name: 'docs-deck-bridge',
            setup(actions) {
              actionsRef.current = actions
              return () => {
                actionsRef.current = null
              }
            },
          }
          ctx.registerControl(adapter)
        },
      },
    ],
    [],
  )

  const onStepChange = useCallback((e: NavigationEvent) => {
    setPosition({ slideIndex: e.slideIndex, stepIndex: e.stepIndex })
  }, [])

  const next = useCallback(() => actionsRef.current?.next(), [])
  const prev = useCallback(() => actionsRef.current?.prev(), [])
  const goTo = useCallback((slide: number, step = 0) => actionsRef.current?.goTo(slide, step), [])

  return { plugins, position, onStepChange, next, prev, goTo }
}

/** Default slide box for docs demos: a left-aligned content slide, theme driven. */
export const demoSlideStyle: CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'flex-start',
  textAlign: 'left',
  gap: '2rem',
  padding: 'var(--rs-spacing-slide, 6rem) calc(var(--rs-spacing-slide, 6rem) * 1.4)',
  background: 'var(--rs-bg)',
  color: 'var(--rs-fg)',
  fontFamily: 'var(--rs-font-body)',
  fontSize: 'var(--rs-font-size-body, 2rem)',
}
