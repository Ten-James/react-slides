import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { codeToHtml } from 'shiki'

export interface CodeBlockProps {
  code: string
  language?: string
  maxHeight?: number
  height?: number
  theme?: string
}

/** Lazy-renders syntax-highlighted code via Shiki. */
export function CodeBlock({
  code,
  language = 'tsx',
  maxHeight,
  height,
  theme = 'github-dark',
}: CodeBlockProps) {
  const [html, setHtml] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void codeToHtml(code, { lang: language, theme }).then((out) => {
      if (!cancelled) setHtml(out)
    })
    return () => {
      cancelled = true
    }
  }, [code, language, theme])

  const style: CSSProperties = {
    ...(height != null ? { height: `${String(height)}px` } : {}),
    ...(maxHeight != null && height == null ? { maxHeight: `${String(maxHeight)}px` } : {}),
  }

  if (html == null) {
    return (
      <pre className="rs-demo-code" style={style}>
        <code>{code}</code>
      </pre>
    )
  }

  return (
    <div
      className="rs-demo-code"
      style={style}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
