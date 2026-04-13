import type { Plugin } from 'vite';

const VIRTUAL_ENTRY_ID = 'virtual:react-slides-entry';
const RESOLVED_VIRTUAL_ENTRY_ID = '\0' + VIRTUAL_ENTRY_ID;

export interface ReactSlidesPluginOptions {
  entry: string;
  viewport?: { width: number; height: number };
}

/**
 * Custom Vite plugin for react-slides.
 *
 * Provides:
 * - A virtual entry module that imports the user's slides, wraps them in
 *   PresentationViewer from @react-slides/viewer, and renders to #root.
 * - An index.html template served during dev and used as build input.
 */
export function reactSlidesPlugin(
  options: ReactSlidesPluginOptions,
): Plugin {
  const { entry, viewport = { width: 1920, height: 1080 } } = options;

  return {
    name: 'react-slides',
    enforce: 'pre',

    config() {
      return {
        optimizeDeps: {
          include: [
            'react',
            'react-dom/client',
            '@react-slides/core',
            '@react-slides/viewer',
          ],
        },
      };
    },

    resolveId(id) {
      if (id === VIRTUAL_ENTRY_ID) {
        return RESOLVED_VIRTUAL_ENTRY_ID;
      }
      return undefined;
    },

    load(id) {
      if (id === RESOLVED_VIRTUAL_ENTRY_ID) {
        // The virtual entry module: imports user slides, wraps in viewer, renders.
        // Use JSON.stringify for the entry path to handle Windows backslashes etc.
        return `
import React from 'react';
import { createRoot } from 'react-dom/client';
import { PresentationViewer } from '@react-slides/viewer';
import SlidesComponent from ${JSON.stringify(entry)};

const viewport = { width: ${viewport.width}, height: ${viewport.height} };

const container = document.getElementById('root');
if (!container) {
  throw new Error('Could not find #root element. Is the HTML template correct?');
}

const root = createRoot(container);
root.render(
  React.createElement(
    PresentationViewer,
    { viewport },
    React.createElement(SlidesComponent)
  )
);

// Enable HMR — accept updates to preserve dev experience
if (import.meta.hot) {
  import.meta.hot.accept();
}
`.trimStart();
      }

      return undefined;
    },

    transformIndexHtml() {
      // Inject the virtual entry script into the HTML
      return [
        {
          tag: 'script',
          attrs: { type: 'module', src: `/@id/${VIRTUAL_ENTRY_ID}` },
          injectTo: 'body',
        },
      ];
    },
  };
}

/**
 * Generate the index.html content used as the app shell.
 */
export function generateIndexHtml(): string {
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
  </body>
</html>
`;
}
