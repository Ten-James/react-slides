import type { CSSProperties, ReactNode } from 'react'
import { usePresentation } from '@react-slides/core'

export interface SlideFooterProps {
  children?: ReactNode
  left?: ReactNode
  center?: ReactNode
  right?: ReactNode
  showSlideNumber?: boolean
  showDate?: boolean
  className?: string
  style?: CSSProperties
}

export function SlideFooter({
  children,
  left,
  center,
  right,
  showSlideNumber = false,
  showDate = false,
  className,
  style,
}: SlideFooterProps): ReactNode {
  const { slideIndex, totalSlides } = usePresentation()

  const baseStyle: CSSProperties = {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '1rem 2rem',
    boxSizing: 'border-box',
    color: 'var(--rs-muted, #888)',
    fontSize: 'var(--rs-font-size-code, 1rem)',
    zIndex: 10,
    ...style,
  }

  if (children != null) {
    return (
      <div className={className} style={baseStyle}>
        {children}
      </div>
    )
  }

  const dateString = showDate ? new Date().toLocaleDateString() : undefined

  return (
    <div className={className} style={baseStyle}>
      <div>{left}{showDate && <span>{dateString}</span>}</div>
      <div>{center}</div>
      <div>
        {right}
        {showSlideNumber && <span>{slideIndex + 1} / {totalSlides}</span>}
      </div>
    </div>
  )
}
