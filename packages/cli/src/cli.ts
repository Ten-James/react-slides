#!/usr/bin/env node

import cac from 'cac';
import { dev } from './commands/dev.js';
import { build } from './commands/build.js';
import { exportPresentation } from './commands/export-cmd.js';
import { init } from './commands/init.js';
import { preview } from './commands/preview.js';

const cli = cac('react-slides');

cli
  .command('dev [entry]', 'Start development server with HMR')
  .option('--port <port>', 'Port number', { default: 3000 })
  .option('--open', 'Open browser on start')
  .option('--host', 'Expose to network')
  .action(async (entry: string | undefined, options: { port: number; open: boolean; host: boolean }) => {
    await dev(entry, {
      port: options.port,
      open: options.open,
      host: options.host,
    });
  });

cli
  .command('build [entry]', 'Production build')
  .option('--out <dir>', 'Output directory', { default: 'dist' })
  .option('--base <path>', 'Base URL for deployment', { default: '/' })
  .action(async (entry: string | undefined, options: { out: string; base: string }) => {
    await build(entry, {
      out: options.out,
      base: options.base,
    });
  });

cli
  .command('export [entry]', 'Export to PDF or static HTML')
  .option('--format <format>', 'Export format: pdf or html', { default: 'pdf' })
  .option('--out <file>', 'Output file or directory')
  .option('--width <width>', 'Viewport width', { default: 1920 })
  .option('--height <height>', 'Viewport height', { default: 1080 })
  .action(async (entry: string | undefined, options: { format: string; out: string; width: number; height: number }) => {
    await exportPresentation(entry, {
      format: options.format as 'pdf' | 'html',
      out: options.out,
      width: options.width,
      height: options.height,
    });
  });

cli
  .command('preview', 'Serve the production build (run `build` first)')
  .option('--port <port>', 'Port number', { default: 4173 })
  .option('--host', 'Expose to network')
  .option('--open', 'Open browser on start')
  .option('--out <dir>', 'Directory to serve', { default: 'dist' })
  .option('--base <path>', 'Base URL the build was made with', { default: '/' })
  .action(async (options: { port: number; host: boolean; open: boolean; out: string; base: string }) => {
    if (cli.args.length > 0) {
      console.warn(
        `  Ignoring "${cli.args.join(' ')}": preview serves the existing build. ` +
          'Pass the entry to `react-slides build` instead.',
      );
    }
    await preview({
      port: options.port,
      host: options.host,
      open: options.open,
      out: options.out,
      base: options.base,
    });
  });

cli
  .command('init [dir]', 'Scaffold a new presentation project')
  .option('--template <template>', 'Template: minimal or full', { default: 'minimal' })
  .action(async (dir: string | undefined, options: { template: string }) => {
    await init(dir, {
      template: options.template as 'minimal' | 'full',
    });
  });

cli.help();
cli.version('0.1.0');

cli.parse(process.argv, { run: false });

try {
  await cli.runMatchedCommand();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error();
  console.error(message.replace(/^/gm, '  '));
  console.error();
  process.exit(1);
}
