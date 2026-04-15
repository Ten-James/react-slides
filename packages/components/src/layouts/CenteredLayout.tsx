import type { CSSProperties, ReactNode } from 'react'

export interface CenteredLayoutProps {
  children: ReactNode
  gap?: string
  padding?: string
  className?: string
  style?: CSSProperties
}

export function CenteredLayout({
  children,
  gap = '1rem',
  padding = '4rem',
  className,
  style,
}: CenteredLayoutProps): ReactNode {
  const baseStyle: CSSProperties = {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap,
    padding,
    boxSizing: 'border-box',
    backgroundColor: 'var(--rs-bg)',
    color: 'var(--rs-fg)',
    ...style,
  }

  return (
    <div className={className} style={baseStyle}>
      {children}
    </div>
  )
}
