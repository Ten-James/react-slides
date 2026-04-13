import type { Plugin } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

export interface ReactSlidesPluginOptions {
  entry: string;
}

/**
 * Custom Vite plugin for react-slides.
 *
 * Writes a temporary entry file that imports the user's slides and renders
 * to #root. Cleans up on server/build close.
 */
export function reactSlidesPlugin(
  options: ReactSlidesPluginOptions,
): Plugin {
  const { entry } = options;
  const entryFileName = '.react-slides-entry.jsx';
  let entryFilePath: string | null = null;

  return {
    name: 'react-slides',
    enforce: 'pre',

    config(userConfig, { command }) {
      const root = userConfig.root ? path.resolve(userConfig.root) : process.cwd();
      entryFilePath = path.resolve(root, entryFileName);

      const code = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import SlidesComponent from ${JSON.stringify(entry)};

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element');

createRoot(container).render(React.createElement(SlidesComponent));

if (import.meta.hot) import.meta.hot.accept();
`.trimStart();
      fs.writeFileSync(entryFilePath, code, 'utf-8');

      return {
        optimizeDeps: command === 'serve' ? {
          include: ['react', 'react-dom/client'],
          exclude: [
            '@react-slides/core',
            '@react-slides/viewer',
            '@react-slides/themes',
            '@react-slides/plugin-shiki',
            '@react-slides/plugin-mermaid',
            '@react-slides/plugin-motion',
          ],
        } : undefined,
      };
    },


    closeBundle() {
      if (entryFilePath && fs.existsSync(entryFilePath)) {
        fs.unlinkSync(entryFilePath);
      }
    },

    buildEnd() {
      // Cleanup on dev server shutdown too
    },
  };
}

/**
 * Generate the index.html content used as the app shell.
 */
export function generateIndexHtml(entryScript = '.react-slides-entry.jsx'): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React Slides</title>
    <style>
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
      html, body, #root { width: 100%; height: 100%; overflow: hidden; }
      body { background: #000; color: #fff; font-family: system-ui, sans-serif; }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/${entryScript}"></script>
  </body>
</html>
`;
}
