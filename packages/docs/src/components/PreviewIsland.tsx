import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import {
  Presentation,
  Slide,
} from '@react-slides/core'
import type {
  ControlAdapter,
  NavigationActions,
  Plugin,
  PluginContext,
} from '@react-slides/core'
import { ThemeProvider, dark } from '@react-slides/themes'
import { DEMOS } from './demo-registry.js'

const NATIVE_W = 1440
const NATIVE_H = 1080

/** Renders the demo identified by `?demo=...` from the parent iframe URL. */
export function PreviewIsland() {
  const [demoId, setDemoId] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setDemoId(params.get('demo'))
  }, [])

  if (demoId == null) {
    return <div style={{ padding: 16 }}>Loading…</div>
  }

  const demo = DEMOS[demoId]
  if (!demo) {
    return (
      <div style={{ padding: 16 }}>
        Demo <code>{demoId}</code> not found.
      </div>
    )
  }

  return <PreviewStage demoId={demoId} />
}

interface StageProps {
  demoId: string
}

function PreviewStage({ demoId }: StageProps) {
  const demo = DEMOS[demoId]!
  const stageRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.25)
  const [position, setPosition] = useState({ slideIndex: 0, stepIndex: 0 })
  const [presentationKey, setPresentationKey] = useState(0)
  const actionsRef = useRef<NavigationActions | null>(null)

  useLayoutEffect(() => {
    if (!stageRef.current) return
    const compute = () => {
      const r = stageRef.current!.getBoundingClientRect()
      const next = Math.min(r.width / NATIVE_W, r.height / NATIVE_H)
      setScale(next > 0 ? next : 0.25)
    }
    compute()
    const ro = new ResizeObserver(compute)
    ro.observe(stageRef.current)
    return () => ro.disconnect()
  }, [])

  const bridge = useMemo<Plugin>(
    () => ({
      name: 'preview-bridge',
      setup(ctx: PluginContext) {
        const adapter: ControlAdapter = {
          name: 'preview-bridge-control',
          setup(actions: NavigationActions) {
            actionsRef.current = actions
            return () => {
              actionsRef.current = null
            }
          },
        }
        ctx.registerControl(adapter)
      },
    }),
    [],
  )

  const plugins = useMemo(() => [bridge], [bridge])

  const handleStepChange = useCallback(
    (e: { slideIndex: number; stepIndex: number }) => {
      setPosition({ slideIndex: e.slideIndex, stepIndex: e.stepIndex })
    },
    [],
  )

  // Keyboard nav scoped to the iframe window only.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(e.key)) {
        e.preventDefault()
        actionsRef.current?.next()
      } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault()
        actionsRef.current?.prev()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const wrapperStyle: CSSProperties = {
    width: `${String(NATIVE_W * scale)}px`,
    height: `${String(NATIVE_H * scale)}px`,
    position: 'relative',
    overflow: 'hidden',
  }

  const innerStyle: CSSProperties = {
    width: `${String(NATIVE_W)}px`,
    height: `${String(NATIVE_H)}px`,
    transform: `scale(${String(scale)})`,
    transformOrigin: 'top left',
    position: 'relative',
  }

  const SlideContent = demo.render

  // Default slide styling — themes provide variables; here we apply them so
  // demo content gets sane typography + padding without each demo repeating it.
  const slideStyle = useMemo<CSSProperties>(
    () => ({
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      textAlign: 'center',
      gap: '1.5rem',
      padding: 'var(--rs-spacing-slide, 4rem)',
      boxSizing: 'border-box',
      background: 'var(--rs-bg)',
      color: 'var(--rs-fg)',
      fontFamily: 'var(--rs-font-body, "Inter", system-ui, sans-serif)',
      fontSize: 'var(--rs-font-size-body, 1.5rem)',
    }),
    [],
  )

  return (
    <>
      <div
        ref={stageRef}
        className="rs-preview-stage"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <div style={wrapperStyle}>
          <div style={innerStyle}>
            <ThemeProvider theme={demo.theme ?? dark}>
              <Presentation
                key={presentationKey}
                plugins={plugins}
                slideStyle={slideStyle}
                onStepChange={handleStepChange}
              >
                <Slide steps={demo.steps}>{SlideContent()}</Slide>
              </Presentation>
            </ThemeProvider>
          </div>
        </div>
      </div>
      <div className="rs-preview-controls">
        <button type="button" onClick={() => actionsRef.current?.prev()}>← Prev</button>
        <button type="button" onClick={() => actionsRef.current?.next()}>Next →</button>
        <button type="button" onClick={() => setPresentationKey((k) => k + 1)}>↺ Restart</button>
        <span className="spacer">
          step {position.stepIndex}
          {demo.steps != null ? ` / ${String(demo.steps)}` : ''}
        </span>
      </div>
    </>
  )
}
