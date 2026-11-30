import type { ControlAdapter, Plugin } from '@react-slides/core';

// Kept free of runtime imports: `react-slides.config.ts` is bundled into the
// browser build too, and the package's `browser` export condition resolves
// `@react-slides/cli` to this file instead of the Node-only programmatic API.

/** Shape of `react-slides.config.ts`. */
export interface ReactSlidesConfig {
  entry?: string;
  viewport?: { width: number; height: number };
  controls?: ControlAdapter[];
  plugins?: Plugin[];
  vite?: Record<string, unknown>;
  export?: {
    pdf?: {
      format?: string;
      quality?: number;
    };
  };
}

/**
 * Identity function providing type-safe config authoring.
 *
 * Usage in react-slides.config.ts:
 * ```ts
 * import { defineConfig } from '@react-slides/cli'
 * export default defineConfig({ ... })
 * ```
 */
export function defineConfig(config: ReactSlidesConfig): ReactSlidesConfig {
  return config;
}
