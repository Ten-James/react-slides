import { useState, useEffect } from 'react'
import { createHighlighter } from 'shiki'
import type { HighlighterProps } from '@react-slides/core'

const DEFAULT_THEME = 'github-dark'

type ShikiInstance = Awaited<ReturnType<typeof createHighlighter>>

/** Module-level cache for the lazily-loaded highlighter instance. */
let cachedHighlighter: ShikiInstance | null = null
let highlighterPromise: Promise<ShikiInstance> | null = null

function getOrCreateHighlighter(): Promise<ShikiInstance> {
  if (cachedHighlighter) return Promise.resolve(cachedHighlighter)
  if (highlighterPromise) return highlighterPromise

  highlighterPromise = createHighlighter({
    themes: [DEFAULT_THEME],
    langs: [],
  }).then((h) => {
    cachedHighlighter = h
    return h
  })

  return highlighterPromise
}

/**
 * Lazy-loading Shiki highlighter component.
 *
 * Loads the Shiki highlighter on first render with default theme 'github-dark'.
 * Shows an empty `<pre>` block while loading.
 * Languages are loaded on demand as needed.
 */
export function ShikiHighlighter({ code, language, lines }: HighlighterProps) {
  const [highlighter, setHighlighter] = useState<ShikiInstance | null>(
    cachedHighlighter,
  )
  const [loadedLang, setLoadedLang] = useState<string | null>(null)

  // Load the highlighter instance
  useEffect(() => {
    if (highlighter) return

    let cancelled = false
    getOrCreateHighlighter().then((h) => {
      if (!cancelled) setHighlighter(h)
    })

    return () => {
      cancelled = true
    }
  }, [highlighter])

  // Load the language on demand once the highlighter is ready
  useEffect(() => {
    if (!highlighter) return

    const loadedLangs = highlighter.getLoadedLanguages()
    if (loadedLangs.includes(language)) {
      setLoadedLang(language)
      return
    }

    setLoadedLang(null)

    let cancelled = false
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    highlighter.loadLanguage(language as any).then(() => {
      if (!cancelled) setLoadedLang(language)
    })

    return () => {
      cancelled = true
    }
  }, [highlighter, language])

  // Loading state: render an empty pre block
  if (!highlighter || loadedLang !== language) {
    return (
      <pre data-language={language} style={{ margin: 0 }}>
        <code />
      </pre>
    )
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tokens = highlighter.codeToTokens(code, {
    lang: language as any,
    theme: DEFAULT_THEME,
  })

  return (
    <pre
      data-language={language}
      style={{
        margin: 0,
        backgroundColor: tokens.bg,
        color: tokens.fg,
      }}
    >
      <code>
        {lines.map((line) => {
          // Shiki tokens are 0-indexed arrays of lines
          const tokenLine = tokens.tokens[line.number - 1]
          return (
            <span
              key={line.number}
              data-line={line.number}
              data-highlighted={line.highlighted}
              data-dimmed={line.dimmed}
              style={{
                opacity: line.dimmed ? 0.4 : 1,
                display: 'block',
                ...(line.highlighted
                  ? { backgroundColor: 'rgba(255, 255, 255, 0.1)' }
                  : undefined),
              }}
            >
              {tokenLine?.map((token, i) => (
                <span key={i} style={{ color: token.color }}>
                  {token.content}
                </span>
              )) ?? '\n'}
            </span>
          )
        })}
      </code>
    </pre>
  )
}
