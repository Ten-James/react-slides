import type { CSSProperties, ReactNode } from 'react'

export interface SplitLayoutProps {
  left: ReactNode
  right: ReactNode
  leftBg?: string
  rightBg?: string
  ratio?: string
  className?: string
  style?: CSSProperties
}

export function SplitLayout({
  left,
  right,
  leftBg,
  rightBg,
  ratio = '1fr 1fr',
  className,
  style,
}: SplitLayoutProps): ReactNode {
  const baseStyle: CSSProperties = {
    width: '100%',
    height: '100%',
    display: 'grid',
    gridTemplateColumns: ratio,
    boxSizing: 'border-box',
    backgroundColor: 'var(--rs-bg)',
    color: 'var(--rs-fg)',
    ...style,
  }

  const panelStyle: CSSProperties = {
    height: '100%',
    padding: 'var(--rs-spacing-slide, 4rem)',
    boxSizing: 'border-box',
    overflow: 'auto',
  }

  const leftStyle: CSSProperties = {
    ...panelStyle,
    ...(leftBg ? { backgroundColor: leftBg } : {}),
  }

  const rightStyle: CSSProperties = {
    ...panelStyle,
    ...(rightBg ? { backgroundColor: rightBg } : {}),
  }

  return (
    <div className={className} style={baseStyle}>
      <div style={leftStyle}>{left}</div>
      <div style={rightStyle}>{right}</div>
    </div>
  )
}
