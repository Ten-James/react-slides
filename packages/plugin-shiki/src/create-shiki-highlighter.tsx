import { createHighlighter } from 'shiki'
import type { ComponentType } from 'react'
import type { HighlighterProps } from '@react-slides/core'
import type { ShikiConfig } from './types.js'

/**
 * Factory function that creates a pre-initialized Shiki highlighter component.
 *
 * Call once at app level, then pass the returned component to CodeStepper.
 *
 * ```ts
 * const MyHighlighter = await createShikiHighlighter({
 *   theme: 'one-dark-pro',
 *   langs: ['typescript', 'rust'],
 * })
 * ```
 */
export async function createShikiHighlighter(
  config?: ShikiConfig,
): Promise<ComponentType<HighlighterProps>> {
  const theme = config?.themes?.dark ?? config?.theme ?? 'github-dark'
  const themes = config?.themes
    ? [config.themes.light, config.themes.dark]
    : [theme]
  const langs = config?.langs ?? []

  const highlighter = await createHighlighter({ themes, langs })

  function ShikiHighlighterComponent({
    code,
    language,
    lines,
  }: HighlighterProps) {
    // Ensure the language is loaded — loadLanguage is sync once pre-loaded
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tokens = highlighter.codeToTokens(code, { lang: language as any, theme: theme as any })

    return (
      <pre data-language={language} style={{ margin: 0 }}>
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

  ShikiHighlighterComponent.displayName = 'ShikiHighlighter'

  return ShikiHighlighterComponent
}
