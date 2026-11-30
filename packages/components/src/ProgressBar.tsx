import type { CSSProperties, ReactNode } from 'react'
import { usePresentation } from '@react-slides/core'

/** Props for `<ProgressBar>`. */
export interface ProgressBarProps {
  position?: 'top' | 'bottom'
  height?: number | string
  color?: string
  className?: string
  style?: CSSProperties
}

/** Thin bar showing how far through the deck you are. Pin it to the top or bottom. */
export function ProgressBar({
  position = 'bottom',
  height = 4,
  color = 'var(--rs-accent)',
  className,
  style,
}: ProgressBarProps): ReactNode {
  const { slideIndex, totalSlides } = usePresentation()

  const progress = totalSlides > 1 ? (slideIndex / (totalSlides - 1)) * 100 : 100

  const containerStyle: CSSProperties = {
    position: 'absolute',
    left: 0,
    right: 0,
    ...(position === 'top' ? { top: 0 } : { bottom: 0 }),
    height: typeof height === 'number' ? `${String(height)}px` : height,
    backgroundColor: 'transparent',
    zIndex: 20,
    ...style,
  }

  const barStyle: CSSProperties = {
    height: '100%',
    width: `${String(progress)}%`,
    backgroundColor: color,
    transition: 'width 0.3s ease',
  }

  return (
    <div className={className} style={containerStyle}>
      <div style={barStyle} />
    </div>
  )
}
