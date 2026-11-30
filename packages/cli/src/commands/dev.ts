import { createServer } from 'vite';
import type { InlineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';
import { loadConfig, withUserViteConfig } from '../config.js';
import { resolveEntry } from '../resolve-entry.js';
import { reactSlidesPlugin, generateIndexHtml, resolveThemeHref } from '../vite-plugin.js';
import { runRestartableServer } from './restartable-server.js';

/** Options for `dev()` and `react-slides dev`. */
export interface DevOptions {
  port?: number;
  open?: boolean;
  host?: boolean;
}

/**
 * Start the react-slides development server.
 *
 * Launches Vite with HMR, the custom react-slides plugin,
 * and the user's vite config merged in.
 */
export async function dev(entry?: string, options: DevOptions = {}): Promise<void> {
  const root = process.cwd();
  const indexHtmlPath = path.resolve(root, 'index.html');
  const ownsIndexHtml = !fs.existsSync(indexHtmlPath);

  async function startServer() {
    const config = await loadConfig();
    const resolvedEntry = resolveEntry(entry ?? config.entry);

    if (ownsIndexHtml) {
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
        server: {
          port: options.port ?? 3000,
          open: options.open ?? false,
          host: options.host ?? false,
        },
        plugins: [
          react(),
          reactSlidesPlugin({ entry: resolvedEntry }),
        ],
      },
      config,
    );

    const server = await createServer(viteConfig);
    await server.listen();

    const urls = server.resolvedUrls ?? { local: [], network: [] };

    console.log();
    console.log(`  react-slides dev server running`);
    console.log();
    for (const url of urls.local) console.log(`  > Local:   ${url}`);
    for (const url of urls.network) console.log(`  > Network: ${url}`);
    if (urls.local[0]) console.log(`  > Speaker: ${urls.local[0]}speaker`);
    console.log(`  > Entry:   ${resolvedEntry}`);
    console.log();

    return server;
  }

  try {
    await runRestartableServer({
      root,
      commandName: 'react-slides dev',
      start: startServer,
      cleanup: () => {
        if (ownsIndexHtml && fs.existsSync(indexHtmlPath)) {
          fs.unlinkSync(indexHtmlPath);
        }
      },
    });
  } catch (error) {
    if (ownsIndexHtml && fs.existsSync(indexHtmlPath)) {
      fs.unlinkSync(indexHtmlPath);
    }
    throw error;
  }
}
