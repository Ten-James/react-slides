import { build as viteBuild } from 'vite';
import type { InlineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';
import { loadConfig, withUserViteConfig } from '../config.js';
import { resolveEntry } from '../resolve-entry.js';
import { reactSlidesPlugin, generateIndexHtml, resolveThemeHref } from '../vite-plugin.js';

/** Options for `build()` and `react-slides build`. */
export interface BuildOptions {
  out?: string;
  base?: string;
}

/**
 * Run a production build of the presentation.
 *
 * Outputs a static SPA (single HTML + JS bundle, plus `speaker.html` for the
 * speaker view) to the specified output directory (defaults to dist/).
 */
export async function build(entry?: string, options: BuildOptions = {}): Promise<void> {
  const config = await loadConfig();
  const resolvedEntry = resolveEntry(entry ?? config.entry);

  const root = process.cwd();
  const indexHtmlPath = path.resolve(root, 'index.html');
  const hadExistingIndexHtml = fs.existsSync(indexHtmlPath);

  // Write a temporary index.html for Vite to use as the build input
  if (!hadExistingIndexHtml) {
    fs.writeFileSync(
      indexHtmlPath,
      generateIndexHtml('.react-slides-entry.jsx', resolveThemeHref(root, resolvedEntry)),
      'utf-8',
    );
  }

  const viteConfig: InlineConfig = withUserViteConfig(
    {
      root,
      configFile: false,
      base: options.base ?? '/',
      build: {
        outDir: options.out ?? 'dist',
        emptyOutDir: true,
      },
      plugins: [
        react(),
        reactSlidesPlugin({ entry: resolvedEntry }),
      ],
    },
    config,
  );

  try {
    await viteBuild(viteConfig);

    console.log();
    console.log(`  Build complete.`);
    console.log(`  Output: ${path.resolve(root, viteConfig.build?.outDir ?? 'dist')}`);
    console.log();
  } finally {
    // Clean up temporary index.html
    if (!hadExistingIndexHtml && fs.existsSync(indexHtmlPath)) {
      fs.unlinkSync(indexHtmlPath);
    }
  }
}
