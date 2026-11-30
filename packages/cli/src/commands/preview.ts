import { preview as vitePreview } from 'vite';
import type { InlineConfig } from 'vite';
import path from 'node:path';
import fs from 'node:fs';
import { loadConfig, withUserViteConfig } from '../config.js';
import { SPEAKER_HTML } from '../vite-plugin.js';

/** Options for `preview()` and `react-slides preview`. */
export interface PreviewOptions {
  port?: number;
  host?: boolean;
  open?: boolean;
  /** Directory containing the production build. Defaults to `dist`. */
  out?: string;
  /** Base URL the build was made with. Defaults to `/`. */
  base?: string;
}

/**
 * Serve the production build (the output of `react-slides build`) locally.
 *
 * Uses `vite preview` with the same `vite` settings from react-slides.config
 * as `build`, so the deck is served under the same base path.
 */
export async function preview(options: PreviewOptions = {}): Promise<void> {
  const config = await loadConfig();
  const root = process.cwd();

  const viteConfig: InlineConfig = withUserViteConfig(
    {
      root,
      configFile: false,
      base: options.base ?? '/',
      build: { outDir: options.out ?? 'dist' },
      preview: {
        port: options.port ?? 4173,
        host: options.host ?? false,
        open: options.open ?? false,
      },
    },
    config,
  );

  const outDir = path.resolve(root, viteConfig.build?.outDir ?? 'dist');
  if (!fs.existsSync(path.join(outDir, 'index.html'))) {
    throw new Error(
      `No production build found in ${outDir}.\n` +
        'Run `react-slides build` first.',
    );
  }

  const server = await vitePreview(viteConfig);
  const urls = server.resolvedUrls ?? { local: [], network: [] };

  console.log();
  console.log('  react-slides preview');
  console.log();
  for (const url of urls.local) console.log(`  > Local:   ${url}`);
  for (const url of urls.network) console.log(`  > Network: ${url}`);
  if (urls.local[0] && fs.existsSync(path.join(outDir, SPEAKER_HTML))) {
    console.log(`  > Speaker: ${urls.local[0]}speaker`);
  }
  console.log(`  > Serving: ${outDir}`);
  console.log();
}
