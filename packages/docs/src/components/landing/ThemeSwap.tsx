import { useState } from 'react'
import type { CSSProperties } from 'react'
import { Presentation, Slide } from '@react-slides/core'
import { ThemeProvider, corporate, dark, hacker, light, minimal } from '@react-slides/themes'
import type { Theme } from '@react-slides/themes'
import { SlideStage } from '../stage/SlideStage'

const THEMES: Theme[] = [dark, light, minimal, corporate, hacker]

const slideStyle: CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'flex-start',
  gap: '2.5rem',
  padding: 'var(--rs-spacing-slide) calc(var(--rs-spacing-slide) * 1.4)',
  background: 'var(--rs-bg)',
  color: 'var(--rs-fg)',
}

/** One slide, five built-in themes, swapped with a single prop. */
export function ThemeSwap() {
  const [theme, setTheme] = useState<Theme>(dark)

  return (
    <div className="theme-swap">
      <div className="theme-swap-pick" role="radiogroup" aria-label="Theme">
        {THEMES.map((t) => (
          <button
            key={t.name}
            type="button"
            role="radio"
            aria-checked={t.name === theme.name}
            className="theme-chip"
            onClick={() => setTheme(t)}
          >
            <span
              className="theme-chip-swatch"
              style={{ background: t.variables['--rs-bg'], borderColor: t.variables['--rs-accent'] }}
            >
              <span style={{ background: t.variables['--rs-accent'] }} />
            </span>
            {t.name}
          </button>
        ))}
      </div>

      <div className="theme-swap-slide">
        <SlideStage width={1920} height={1080} label={`Slide rendered with the ${theme.name} theme`}>
          <ThemeProvider theme={theme} reset={false}>
            <Presentation slideStyle={slideStyle}>
              <Slide>
                <div key={theme.name} className="theme-swap-content">
                  <h1>Quarterly review</h1>
                  <p>
                    Same slide, <strong>{theme.name}</strong> theme.
                  </p>
                  <pre>
                    <code>{`<ThemeProvider theme={${theme.name}}>`}</code>
                  </pre>
                </div>
              </Slide>
            </Presentation>
          </ThemeProvider>
        </SlideStage>
      </div>
    </div>
  )
}
