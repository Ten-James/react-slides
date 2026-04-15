import type { CSSProperties, ReactNode } from 'react'

export interface StackLayoutProps {
  children: ReactNode
  gap?: string
  padding?: string
  align?: 'left' | 'center' | 'right'
  className?: string
  style?: CSSProperties
}

const ALIGN_MAP: Record<string, CSSProperties['alignItems']> = {
  left: 'flex-start',
  center: 'center',
  right: 'flex-end',
}

export function StackLayout({
  children,
  gap = '1rem',
  padding = '4rem',
  align = 'left',
  className,
  style,
}: StackLayoutProps): ReactNode {
  const baseStyle: CSSProperties = {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: ALIGN_MAP[align],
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
