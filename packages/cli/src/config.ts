import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { mergeConfig } from 'vite';
import type { InlineConfig } from 'vite';
import type { ReactSlidesConfig } from './define-config.js';

export { defineConfig } from './define-config.js';
export type { ReactSlidesConfig } from './define-config.js';

/**
 * Apply the `vite` key of react-slides.config on top of the CLI's own Vite
 * settings. Nested objects are merged and arrays such as `plugins` are
 * concatenated, so an override never drops the CLI's plugins or server
 * options.
 */
export function withUserViteConfig(
  cliConfig: InlineConfig,
  config: ReactSlidesConfig,
): InlineConfig {
  return config.vite ? mergeConfig(cliConfig, config.vite as InlineConfig) : cliConfig;
}

export const CONFIG_FILENAMES = [
  'react-slides.config.ts',
  'react-slides.config.js',
  'react-slides.config.mjs',
];

/**
 * Find the first react-slides config file in the given directory.
 */
export function findConfigFile(root: string = process.cwd()): string | undefined {
  for (const filename of CONFIG_FILENAMES) {
    const filepath = path.resolve(root, filename);
    if (fs.existsSync(filepath)) {
      return filepath;
    }
  }
  return undefined;
}

/**
 * Load react-slides config from the current working directory.
 * Tries react-slides.config.ts, .js, .mjs in order.
 * Falls back to an empty config if no file is found.
 */
export async function loadConfig(): Promise<ReactSlidesConfig> {
  const cwd = process.cwd();
  const configPath = findConfigFile(cwd);

  if (!configPath) {
    console.warn(
      'No react-slides.config found — using default controls. ' +
        'Run `react-slides init` or add react-slides.config.ts.',
    );
    return {};
  }

  const filename = path.basename(configPath);

  try {
    // For .ts files, use Vite's SSR module loader to handle transpilation
    if (filename.endsWith('.ts')) {
      const { createServer } = await import('vite');
      const server = await createServer({
        configFile: false,
        server: { middlewareMode: true },
        optimizeDeps: { noDiscovery: true, include: [] },
      });
      try {
        const mod = await server.ssrLoadModule(configPath);
        return (mod.default ?? mod) as ReactSlidesConfig;
      } finally {
        await server.close();
      }
    }

    // For .js and .mjs files, use dynamic import directly
    const fileUrl = pathToFileURL(configPath).href;
    const mod = await import(fileUrl) as { default?: ReactSlidesConfig };
    return mod.default ?? (mod as unknown as ReactSlidesConfig);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(
      `Warning: Failed to load config from ${filename}: ${message}`,
    );
    return {};
  }
}
