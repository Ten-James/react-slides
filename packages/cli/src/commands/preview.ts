import { createServer } from 'vite';
import type { InlineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';
import { loadConfig } from '../config.js';
import { resolveEntry } from '../resolve-entry.js';
import { reactSlidesPlugin, generateIndexHtml, resolveThemeHref } from '../vite-plugin.js';
import { runRestartableServer } from './restartable-server.js';

export interface PreviewOptions {
  port?: number;
  host?: boolean;
}

export async function preview(entry?: string, options: PreviewOptions = {}): Promise<void> {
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
        open: false,
        host: options.host ?? false,
      },
      plugins: [
        react(),
        reactSlidesPlugin({ entry: resolvedEntry, speaker: true }),
      ],
      ...(config.vite as InlineConfig | undefined),
    };

    const server = await createServer(viteConfig);
    await server.listen();

    const port = server.config.server.port ?? 3000;
    const protocol = server.config.server.https ? 'https' : 'http';
    const host = 'localhost';

    console.log();
    console.log('  react-slides preview');
    console.log();
    console.log(`  > Presentation: ${protocol}://${host}:${port}/`);
    console.log(`  > Speaker view: ${protocol}://${host}:${port}/speaker`);
    console.log(`  > Entry:        ${resolvedEntry}`);
    console.log();

    return server;
  }

  try {
    await runRestartableServer({
      root,
      commandName: 'react-slides preview',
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
