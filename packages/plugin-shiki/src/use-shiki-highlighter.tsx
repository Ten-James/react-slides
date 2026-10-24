import { useState, useEffect, useMemo, type ComponentType } from 'react'
import { createHighlighter } from 'shiki'
import type { BundledLanguage } from 'shiki'
import type { HighlighterProps } from '@react-slides/core'
import type { ShikiConfig } from './types.js'

const DEFAULT_THEME = 'github-dark'

type ShikiInstance = Awaited<ReturnType<typeof createHighlighter>>

type TokenLine = { color?: string; content: string }[]

function renderHighlightedLines(
  lines: HighlighterProps['lines'],
  tokenLines: TokenLine[],
) {
  // `lines[i]` describes line i of the highlighted `code`. `line.number` is
  // the line's position in the full snippet, which differs when CodeStepper
  // passes a range that doesn't start at line 1.
  return lines.map((line, index) => {
    const tokenLine = tokenLines[index]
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
        {tokenLine?.length
          ? tokenLine.map((token, i) => (
              <span key={i} style={{ color: token.color }}>
                {token.content}
              </span>
            ))
          : // Blank line: keep its height
            '\n'}
      </span>
    )
  })
}

function resolveShikiOptions(config?: ShikiConfig) {
  const theme = config?.themes?.dark ?? config?.theme ?? DEFAULT_THEME
  const themes = config?.themes
    ? [config.themes.light, config.themes.dark]
    : [theme]
  const langs = config?.langs ?? []
  return { theme, themes, langs }
}

/**
 * Creates a Shiki highlighter component in the background.
 *
 * Call from a React component (e.g. your presentation root), then pass the
 * returned component to `CodeStepper` / `CodeDiff` via the `highlighter` prop.
 *
 * ```tsx
 * const Highlighter = useShikiHighlighter({ theme: 'one-dark-pro', langs: ['tsx'] })
 * <CodeStepper language="tsx" highlighter={Highlighter} steps={[…]}>…</CodeStepper>
 * ```
 */
export function useShikiHighlighter(
  config?: ShikiConfig,
): ComponentType<HighlighterProps> {
  const { theme, themes, langs } = resolveShikiOptions(config)
  const themesLight = config?.themes?.light
  const themesDark = config?.themes?.dark
  const langsKey = langs.join(',')

  const [highlighter, setHighlighter] = useState<ShikiInstance | null>(null)

  useEffect(() => {
    let cancelled = false
    setHighlighter(null)

    createHighlighter({ themes, langs }).then((h) => {
      if (!cancelled) setHighlighter(h)
    })

    return () => {
      cancelled = true
    }
  }, [theme, themesLight, themesDark, langsKey])

  return useMemo(() => {
    function ShikiHighlighterComponent({
      code,
      language,
      lines,
    }: HighlighterProps) {
      const [loadedLang, setLoadedLang] = useState<string | null>(null)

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

      if (!highlighter || loadedLang !== language) {
        return (
          <pre data-language={language} style={{ margin: 0 }}>
            <code />
          </pre>
        )
      }

      const tokens = highlighter.codeToTokens(code, {
        lang: language as BundledLanguage,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        theme: theme as any,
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
          <code>{renderHighlightedLines(lines, tokens.tokens)}</code>
        </pre>
      )
    }

    ShikiHighlighterComponent.displayName = 'ShikiHighlighter'
    return ShikiHighlighterComponent
  }, [highlighter, theme])
}
