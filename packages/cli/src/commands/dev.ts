import { createServer } from 'vite';
import type { InlineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';
import { loadConfig } from '../config.js';
import { resolveEntry } from '../resolve-entry.js';
import { reactSlidesPlugin, generateIndexHtml } from '../vite-plugin.js';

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
  const config = await loadConfig();
  const resolvedEntry = resolveEntry(entry ?? config.entry);
  const viewport = config.viewport ?? { width: 1920, height: 1080 };

  // Write a temporary index.html for Vite to use as the entry
  const root = process.cwd();
  const indexHtmlPath = path.resolve(root, 'index.html');
  const hadExistingIndexHtml = fs.existsSync(indexHtmlPath);
  if (!hadExistingIndexHtml) {
    fs.writeFileSync(indexHtmlPath, generateIndexHtml(), 'utf-8');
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
      reactSlidesPlugin({ entry: resolvedEntry, viewport }),
    ],
    // Merge user's vite config overrides
    ...(config.vite as InlineConfig | undefined),
  };

  try {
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

    // Clean up temporary index.html on server close
    if (!hadExistingIndexHtml) {
      server.httpServer?.on('close', () => {
        try {
          fs.unlinkSync(indexHtmlPath);
        } catch {
          // ignore cleanup errors
        }
      });
    }
  } catch (error) {
    // Clean up temp index.html on error
    if (!hadExistingIndexHtml && fs.existsSync(indexHtmlPath)) {
      fs.unlinkSync(indexHtmlPath);
    }
    throw error;
  }
}
