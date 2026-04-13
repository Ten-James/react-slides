import { useEffect, useId } from 'react'
import type { ReactNode } from 'react'
import { useSlide } from '../hooks.js'
import type { FragmentGroupProps } from '../types.js'
import { isFragmentVisible } from '../utils.js'

/**
 * Registers as a single fragment. All children share one step and appear together.
 */
export function FragmentGroup({
  children,
  step: explicitStep,
  as: Component = 'div',
  className,
  activeClassName,
  style,
}: FragmentGroupProps): ReactNode {
  const fragmentId = useId()
  const slide = useSlide()

  const assignedStep = slide.registerFragment(fragmentId, explicitStep)

  useEffect(() => {
    return () => slide.unregisterFragment(fragmentId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fragmentId])

  const visible = isFragmentVisible(assignedStep, undefined, slide.stepIndex)

  const classes = [
    className,
    visible ? activeClassName : undefined,
  ]
    .filter(Boolean)
    .join(' ') || undefined

  return (
    <Component
      data-fragment-visible={visible}
      data-fragment-step={assignedStep}
      className={classes}
      style={style}
    >
      {children}
    </Component>
  )
}
