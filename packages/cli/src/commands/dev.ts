import { createServer } from 'vite';
import type { InlineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';
import { loadConfig } from '../config.js';
import { resolveEntry } from '../resolve-entry.js';
import { reactSlidesPlugin, generateIndexHtml, resolveThemeHref } from '../vite-plugin.js';
import { runRestartableServer } from './restartable-server.js';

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

    const viteConfig: InlineConfig = {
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
      // Merge user's vite config overrides
      ...(config.vite as InlineConfig | undefined),
    };

    const server = await createServer(viteConfig);
    await server.listen();

    const info = server.config.server;
    const port = server.config.server.port ?? 3000;
    const host = typeof info.host === 'string' ? info.host : 'localhost';
    const protocol = server.config.server.https ? 'https' : 'http';

    console.log();
    console.log(`  react-slides dev server running`);
    console.log();
    console.log(`  > Local:   ${protocol}://${host}:${port}/`);
    if (options.host) {
      console.log(`  > Network: use --host to expose`);
    }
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
