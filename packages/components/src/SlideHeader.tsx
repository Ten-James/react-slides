import type { CSSProperties, ReactNode } from 'react'
import { usePresentation } from '@react-slides/core'

export interface SlideHeaderProps {
  children?: ReactNode
  title?: string
  logo?: ReactNode
  showSlideNumber?: boolean
  className?: string
  style?: CSSProperties
}

export function SlideHeader({
  children,
  title,
  logo,
  showSlideNumber = false,
  className,
  style,
}: SlideHeaderProps): ReactNode {
  const { slideIndex, totalSlides } = usePresentation()

  const baseStyle: CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '1rem 2rem',
    boxSizing: 'border-box',
    color: 'var(--rs-fg)',
    fontSize: 'var(--rs-font-size-code, 1rem)',
    zIndex: 10,
    ...style,
  }

  const titleStyle: CSSProperties = {
    fontWeight: 600,
  }

  return (
    <div className={className} style={baseStyle}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {logo}
        {title != null && <span style={titleStyle}>{title}</span>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {children}
        {showSlideNumber && (
          <span>{slideIndex + 1} / {totalSlides}</span>
        )}
      </div>
    </div>
  )
}
