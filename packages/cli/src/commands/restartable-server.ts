import fs from 'node:fs';
import path from 'node:path';
import type { FSWatcher } from 'node:fs';
import type { ViteDevServer } from 'vite';
import { CONFIG_FILENAMES } from '../config.js';

export interface RestartableServerOptions {
  root: string;
  commandName: string;
  start: () => Promise<ViteDevServer>;
  cleanup?: () => void;
}

const WATCHED_FILENAMES = new Set(['package.json', ...CONFIG_FILENAMES]);

export async function runRestartableServer({
  root,
  commandName,
  start,
  cleanup: cleanupTempFiles,
}: RestartableServerOptions): Promise<void> {
  let server = await start();
  let restarting = false;
  let pendingRestart = false;
  let debounce: NodeJS.Timeout | undefined;

  async function restart(changedFile: string): Promise<void> {
    if (restarting) {
      pendingRestart = true;
      return;
    }

    restarting = true;
    console.log();
    console.log(`  ${commandName} restarting after ${changedFile} changed...`);
    console.log();

    try {
      await server.close();
      server = await start();
    } catch (error) {
      console.error(`  Failed to restart ${commandName}.`);
      console.error(error);
    } finally {
      restarting = false;
      if (pendingRestart) {
        pendingRestart = false;
        await restart(changedFile);
      }
    }
  }

  let watcher: FSWatcher | undefined;

  try {
    watcher = fs.watch(root, (_eventType, filename) => {
      if (!filename) return;

      const basename = path.basename(filename.toString());
      if (!WATCHED_FILENAMES.has(basename)) return;

      if (debounce) clearTimeout(debounce);
      debounce = setTimeout(() => {
        void restart(basename);
      }, 100);
    });
  } catch (error) {
    console.warn(`  Warning: could not watch ${root} for config changes.`);
    console.warn(error);
  }

  const cleanup = async () => {
    if (debounce) clearTimeout(debounce);
    watcher?.close();
    await server.close();
    cleanupTempFiles?.();
  };

  process.once('SIGINT', () => {
    void cleanup().finally(() => process.exit(0));
  });
  process.once('SIGTERM', () => {
    void cleanup().finally(() => process.exit(0));
  });
}
