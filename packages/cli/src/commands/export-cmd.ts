import { loadConfig } from '../config.js';
import { resolveEntry } from '../resolve-entry.js';

export interface ExportOptions {
  format?: 'pdf' | 'html';
  out?: string;
  width?: number;
  height?: number;
}

/**
 * Export the presentation to a static format (PDF or HTML).
 *
 * Currently a placeholder — PDF export requires Playwright which
 * will be implemented in a future release. The function signature
 * and option types are structured for that future implementation.
 */
export async function exportPresentation(
  entry?: string,
  options: ExportOptions = {},
): Promise<void> {
  const config = await loadConfig();
  const resolvedEntry = resolveEntry(entry ?? config.entry);
  const format = options.format ?? 'pdf';
  const width = options.width ?? config.viewport?.width ?? 1920;
  const height = options.height ?? config.viewport?.height ?? 1080;

  console.log();
  console.log(`  Export format: ${format}`);
  console.log(`  Entry:   ${resolvedEntry}`);
  console.log(`  Viewport: ${width}x${height}`);
  console.log();

  if (format === 'pdf') {
    console.log(
      '  PDF export requires playwright — coming soon.',
    );
    console.log(
      '  Install playwright when available: pnpm add -D playwright',
    );
  } else {
    console.log(
      '  Static HTML export — coming soon.',
    );
  }

  if (options.out) {
    console.log(`  Output would be written to: ${options.out}`);
  }

  console.log();
}
