// Programmatic API for @react-slides/cli

export { defineConfig, loadConfig, findConfigFile } from './config.js';
export type { ReactSlidesConfig } from './config.js';

export { dev } from './commands/dev.js';
export type { DevOptions } from './commands/dev.js';

export { build } from './commands/build.js';
export type { BuildOptions } from './commands/build.js';

export { exportPresentation } from './commands/export-cmd.js';
export type { ExportOptions } from './commands/export-cmd.js';

export { preview } from './commands/preview.js';
export type { PreviewOptions } from './commands/preview.js';

export { init } from './commands/init.js';
export type { InitOptions } from './commands/init.js';
