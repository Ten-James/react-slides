import type { CSSProperties, ReactNode } from 'react'

/** Props for `<TwoColumnLayout>`. */
export interface TwoColumnLayoutProps {
  left: ReactNode
  right: ReactNode
  ratio?: string
  gap?: string
  align?: 'start' | 'center' | 'end' | 'stretch'
  className?: string
  style?: CSSProperties
}

/** Two grid columns on one shared background, with a configurable ratio. */
export function TwoColumnLayout({
  left,
  right,
  ratio = '1fr 1fr',
  gap = '2rem',
  align = 'start',
  className,
  style,
}: TwoColumnLayoutProps): ReactNode {
  const baseStyle: CSSProperties = {
    width: '100%',
    height: '100%',
    display: 'grid',
    gridTemplateColumns: ratio,
    gap,
    alignItems: align,
    boxSizing: 'border-box',
    backgroundColor: 'var(--rs-bg)',
    color: 'var(--rs-fg)',
    ...style,
  }

  return (
    <div className={className} style={baseStyle}>
      <div>{left}</div>
      <div>{right}</div>
    </div>
  )
}
