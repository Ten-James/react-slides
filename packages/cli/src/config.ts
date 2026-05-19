import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

export interface ReactSlidesConfig {
  entry?: string;
  viewport?: { width: number; height: number };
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

export const CONFIG_FILENAMES = [
  'react-slides.config.ts',
  'react-slides.config.js',
  'react-slides.config.mjs',
];

/**
 * Load react-slides config from the current working directory.
 * Tries react-slides.config.ts, .js, .mjs in order.
 * Falls back to an empty config if no file is found.
 */
export async function loadConfig(): Promise<ReactSlidesConfig> {
  const cwd = process.cwd();

  for (const filename of CONFIG_FILENAMES) {
    const filepath = path.resolve(cwd, filename);
    if (!fs.existsSync(filepath)) {
      continue;
    }

    try {
      // For .ts files, use Vite's SSR module loader to handle transpilation
      if (filename.endsWith('.ts')) {
        const { createServer } = await import('vite');
        const server = await createServer({
          configFile: false,
          server: { middlewareMode: true },
          optimizeDeps: { disabled: true },
        });
        try {
          const mod = await server.ssrLoadModule(filepath);
          return (mod.default ?? mod) as ReactSlidesConfig;
        } finally {
          await server.close();
        }
      }

      // For .js and .mjs files, use dynamic import directly
      const fileUrl = pathToFileURL(filepath).href;
      const mod = await import(fileUrl) as { default?: ReactSlidesConfig };
      return mod.default ?? (mod as unknown as ReactSlidesConfig);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(
        `Warning: Failed to load config from ${filename}: ${message}`,
      );
    }
  }

  return {};
}
