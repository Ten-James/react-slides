import { createServer } from 'vite';
import type { InlineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';
import { loadConfig } from '../config.js';
import { resolveEntry } from '../resolve-entry.js';
import { reactSlidesPlugin, generateIndexHtml } from '../vite-plugin.js';

export interface PreviewOptions {
  port?: number;
  host?: boolean;
}

export async function preview(entry?: string, options: PreviewOptions = {}): Promise<void> {
  const config = await loadConfig();
  const resolvedEntry = resolveEntry(entry ?? config.entry);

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
      open: false,
      host: options.host ?? false,
    },
    plugins: [
      react(),
      reactSlidesPlugin({ entry: resolvedEntry, speaker: true }),
    ],
    ...(config.vite as InlineConfig | undefined),
  };

  try {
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

    if (!hadExistingIndexHtml) {
      server.httpServer?.on('close', () => {
        try { fs.unlinkSync(indexHtmlPath); } catch { /* ignore */ }
      });
    }
  } catch (error) {
    if (!hadExistingIndexHtml && fs.existsSync(indexHtmlPath)) {
      fs.unlinkSync(indexHtmlPath);
    }
    throw error;
  }
}
