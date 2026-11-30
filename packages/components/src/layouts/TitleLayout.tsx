import type { CSSProperties, ReactNode } from 'react'

/** Props for `<TitleLayout>`. */
export interface TitleLayoutProps {
  children: ReactNode
  subtitle?: ReactNode
  footer?: ReactNode
  className?: string
  style?: CSSProperties
}

/** Cover slide: centred title, optional subtitle below and a footer pinned to the bottom. */
export function TitleLayout({
  children,
  subtitle,
  footer,
  className,
  style,
}: TitleLayoutProps): ReactNode {
  const baseStyle: CSSProperties = {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    boxSizing: 'border-box',
    padding: 'var(--rs-spacing-slide, 4rem)',
    backgroundColor: 'var(--rs-bg)',
    color: 'var(--rs-fg)',
    ...style,
  }

  const subtitleStyle: CSSProperties = {
    marginTop: '1rem',
    color: 'var(--rs-muted, #888)',
    fontSize: 'var(--rs-font-size-body, 1.5rem)',
  }

  const footerStyle: CSSProperties = {
    position: 'absolute',
    bottom: 'var(--rs-spacing-slide, 4rem)',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: 'var(--rs-muted, #888)',
    fontSize: 'var(--rs-font-size-code, 1rem)',
  }

  return (
    <div className={className} style={baseStyle}>
      <div>{children}</div>
      {subtitle != null && <div style={subtitleStyle}>{subtitle}</div>}
      {footer != null && <div style={footerStyle}>{footer}</div>}
    </div>
  )
}
