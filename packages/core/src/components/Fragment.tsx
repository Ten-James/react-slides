import { useEffect, useId } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { useSlide } from '../hooks.js'
import type { FragmentProps } from '../types.js'
import { isFragmentVisible } from '../utils.js'

export function Fragment({
  children,
  step: explicitStep,
  exit,
  as: Component = 'div',
  className,
  activeClassName,
  exitClassName,
  style,
}: FragmentProps): ReactNode {
  const fragmentId = useId()
  const slide = useSlide()

  // Register with slide context on mount
  const assignedStep = slide.registerFragment(
    fragmentId,
    typeof explicitStep === 'number' ? explicitStep : undefined,
  )

  useEffect(() => {
    return () => slide.unregisterFragment(fragmentId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fragmentId])

  // Use the explicit step array if provided, otherwise the assigned step
  const step = Array.isArray(explicitStep) ? explicitStep : assignedStep

  const visible = isFragmentVisible(step, exit, slide.stepIndex)
  const wasVisible =
    slide.stepIndex > 0 && isFragmentVisible(step, exit, slide.stepIndex - 1)
  const entered = visible && !wasVisible
  const exited = !visible && wasVisible

  const fragmentState = entered ? 'entered' : exited ? 'exited' : visible ? 'visible' : 'hidden'

  const classes = [
    className,
    visible ? activeClassName : undefined,
    exited ? exitClassName : undefined,
  ]
    .filter(Boolean)
    .join(' ') || undefined

  const mergedStyle: CSSProperties = {
    ...style,
    visibility: visible ? 'visible' : 'hidden',
  }

  return (
    <Component
      data-fragment-visible={visible}
      data-fragment-step={Array.isArray(step) ? step.join(',') : step}
      data-fragment-state={fragmentState}
      className={classes}
      style={mergedStyle}
    >
      {children}
    </Component>
  )
}
