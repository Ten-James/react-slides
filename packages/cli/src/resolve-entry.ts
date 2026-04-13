import path from 'node:path';
import fs from 'node:fs';

const CANDIDATE_ENTRIES = [
  'slides.tsx',
  'slides.jsx',
  'src/slides.tsx',
  'src/slides.jsx',
  'presentation.tsx',
  'src/presentation.tsx',
];

/**
 * Resolve the slides entry file.
 *
 * If an explicit path is provided, it is resolved relative to cwd and verified.
 * Otherwise, a set of conventional filenames is checked in order.
 * Throws with a clear message if no entry file can be found.
 */
export function resolveEntry(explicit?: string): string {
  const cwd = process.cwd();

  if (explicit) {
    const resolved = path.resolve(cwd, explicit);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Entry file not found: ${resolved}`);
    }
    return resolved;
  }

  for (const candidate of CANDIDATE_ENTRIES) {
    const resolved = path.resolve(cwd, candidate);
    if (fs.existsSync(resolved)) {
      return resolved;
    }
  }

  throw new Error(
    [
      'Could not find a slides entry file.',
      'Looked for: ' + CANDIDATE_ENTRIES.join(', '),
      '',
      'Create one of these files or specify the entry explicitly:',
      '  react-slides dev ./path/to/slides.tsx',
    ].join('\n'),
  );
}
