import type { CSSProperties, ReactNode } from 'react'

export interface SectionLayoutProps {
  children: ReactNode
  number?: string | number
  className?: string
  style?: CSSProperties
}

export function SectionLayout({
  children,
  number,
  className,
  style,
}: SectionLayoutProps): ReactNode {
  const baseStyle: CSSProperties = {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    padding: 'var(--rs-spacing-slide, 4rem)',
    backgroundColor: 'var(--rs-bg)',
    color: 'var(--rs-fg)',
    ...style,
  }

  const numberStyle: CSSProperties = {
    fontSize: 'var(--rs-font-size-body, 1.5rem)',
    color: 'var(--rs-muted, #888)',
    marginBottom: '0.5rem',
    fontWeight: 600,
  }

  const titleStyle: CSSProperties = {
    fontSize: 'var(--rs-font-size-h1, 3.5rem)',
    fontFamily: 'var(--rs-font-heading, system-ui, sans-serif)',
    fontWeight: 700,
    textAlign: 'center',
  }

  return (
    <div className={className} style={baseStyle}>
      {number != null && <div style={numberStyle}>{number}</div>}
      <div style={titleStyle}>{children}</div>
    </div>
  )
}
