import type { Plugin } from 'vite';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findConfigFile } from './config.js';

export const VIRTUAL_SETUP_ID = 'virtual:react-slides-setup';
const RESOLVED_VIRTUAL_SETUP_ID = '\0' + VIRTUAL_SETUP_ID;

const DEFAULT_VIEWPORT = { width: 1920, height: 1080 };

const EXCLUDED_FROM_PREBUNDLE = [
  // Imported by react-slides.config.ts; its browser entry has no dependencies.
  '@react-slides/cli',
  '@react-slides/core',
  '@react-slides/components',
  '@react-slides/viewer',
  '@react-slides/themes',
  '@react-slides/plugin-shiki',
  '@react-slides/plugin-mermaid',
  '@react-slides/plugin-motion',
];

// Dependencies of excluded plugins that still need pre-bundling. Vite never
// optimizes imports made from inside node_modules by an excluded package, so
// these would be served unbundled and their CommonJS dependencies would fail
// to load (e.g. mermaid → "fastdom does not provide an export named default").
const PLUGIN_DEPS_TO_PREBUNDLE: Record<string, string[]> = {
  '@react-slides/plugin-mermaid': ['mermaid'],
};

/**
 * `optimizeDeps.include` entries for the plugins installed in `root`, in the
 * nested `plugin > dep` form so they resolve even when the dependency is not
 * hoisted (pnpm). Plugins that aren't installed are skipped.
 */
function resolvePluginPrebundles(root: string): string[] {
  const require = createRequire(path.join(root, 'package.json'));
  const include: string[] = [];

  for (const [pluginName, deps] of Object.entries(PLUGIN_DEPS_TO_PREBUNDLE)) {
    try {
      require.resolve(pluginName);
    } catch {
      continue;
    }
    for (const dep of deps) {
      include.push(`${pluginName} > ${dep}`);
    }
  }

  return include;
}

export const SPEAKER_HTML = 'speaker.html';

export interface ReactSlidesPluginOptions {
  entry: string;
}

function generateSetupModuleSource(configPath: string | undefined): string {
  if (configPath) {
    return `
import config from ${JSON.stringify(configPath)};

export const controls = config.controls ?? [];
export const plugins = config.plugins ?? [];
export const viewport = config.viewport ?? ${JSON.stringify(DEFAULT_VIEWPORT)};
`.trimStart();
  }

  return `
import { keyboard, touch } from '@react-slides/viewer';

export const controls = [keyboard(), touch()];
export const plugins = [];
export const viewport = ${JSON.stringify(DEFAULT_VIEWPORT)};
`.trimStart();
}

function isSpeakerRequest(url: string | undefined, base: string): boolean {
  const pathname = url?.split('?')[0];
  return (
    pathname === `${base}speaker` ||
    pathname === `${base}speaker/` ||
    pathname === `${base}${SPEAKER_HTML}`
  );
}

export function reactSlidesPlugin(options: ReactSlidesPluginOptions): Plugin {
  const { entry } = options;
  let root = '';
  let base = '/';
  const tmpFiles: string[] = [];

  function writeTmp(name: string, content: string) {
    const p = path.resolve(root, name);
    fs.writeFileSync(p, content, 'utf-8');
    tmpFiles.push(p);
  }

  function resolveCliFile(...segments: string[]): string {
    return path.resolve(path.dirname(fileURLToPath(import.meta.url)), ...segments);
  }

  function resolveSanitizeUrlShim(): string {
    const candidates = [
      resolveCliFile('shims', 'sanitize-url.js'),
      resolveCliFile('shims', 'sanitize-url.ts'),
    ];

    const shim = candidates.find((candidate) => fs.existsSync(candidate));
    if (!shim) {
      throw new Error('Missing @react-slides/cli sanitize-url shim.');
    }

    return shim;
  }

  return {
    name: 'react-slides',
    enforce: 'pre',

    resolveId(id) {
      if (id === VIRTUAL_SETUP_ID) {
        return RESOLVED_VIRTUAL_SETUP_ID;
      }
    },

    load(id) {
      if (id === RESOLVED_VIRTUAL_SETUP_ID) {
        const projectRoot = root || process.cwd();
        const configPath = findConfigFile(projectRoot);
        return generateSetupModuleSource(configPath);
      }
    },

    config(userConfig, { command }) {
      root = userConfig.root ? path.resolve(userConfig.root) : process.cwd();

      // Main entry — renders user's slides, supports ?slide=N&step=S for external navigation
      writeTmp('.react-slides-entry.jsx', `
import React from 'react';
import { createRoot } from 'react-dom/client';
import SlidesComponent from ${JSON.stringify(entry)};
import { controls, plugins, viewport } from '${VIRTUAL_SETUP_ID}';
import { PresentationViewer } from '@react-slides/viewer';

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element');
createRoot(container).render(
  React.createElement(
    PresentationViewer,
    { controls, plugins, viewport },
    React.createElement(SlidesComponent),
  ),
);

// Support ?slide=N&step=S for speaker view iframes
const params = new URLSearchParams(window.location.search);
const targetSlide = params.get('slide');
if (targetSlide != null) {
  const targetStep = Number(params.get('step') || '0');
  const check = () => {
    if (window.__reactSlides) {
      window.__reactSlides.goTo(Number(targetSlide), targetStep);
    } else {
      requestAnimationFrame(check);
    }
  };
  check();
}

if (import.meta.hot) import.meta.hot.accept();
`.trimStart());

      return {
        resolve: {
          alias: [
            {
              find: '@braintree/sanitize-url',
              replacement: resolveSanitizeUrlShim(),
            },
            {
              find: /^dayjs$/,
              replacement: 'dayjs/esm/index.js',
            },
          ],
        },
        optimizeDeps: command === 'serve' ? {
          include: ['react', 'react-dom/client', ...resolvePluginPrebundles(root)],
          exclude: EXCLUDED_FROM_PREBUNDLE,
        } : undefined,
      };
    },

    configResolved(config) {
      base = config.base;
    },

    configureServer(server) {
      // Speaker view, served from memory so nothing is written to the project.
      server.middlewares.use((req, res, next) => {
        if (!isSpeakerRequest(req.url, server.config.base)) return next();
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(generateSpeakerHtml(server.config.base));
      });
    },

    generateBundle() {
      // Ship the speaker view with the build, so `react-slides preview` and
      // static hosts serve it next to the deck.
      this.emitFile({
        type: 'asset',
        fileName: SPEAKER_HTML,
        source: generateSpeakerHtml(base),
      });
    },

    closeBundle() {
      for (const f of tmpFiles) {
        if (fs.existsSync(f)) fs.unlinkSync(f);
      }
    },
  };
}

export function resolveThemeHref(root: string, entry: string): string | undefined {
  const resolvedRoot = path.resolve(root);
  const entryDir = path.dirname(path.resolve(resolvedRoot, entry));
  const candidates = [
    path.resolve(entryDir, 'theme.css'),
    path.resolve(resolvedRoot, 'theme.css'),
  ];

  const themePath = candidates.find((candidate) => fs.existsSync(candidate));
  if (!themePath) return undefined;

  return `/${path.relative(resolvedRoot, themePath).split(path.sep).join('/')}`;
}

export function generateIndexHtml(
  entryScript = '.react-slides-entry.jsx',
  themeHref?: string,
): string {
  const themeLink = themeHref
    ? `    <link rel="stylesheet" href="${themeHref}" />\n`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React Slides</title>
${themeLink.trimEnd()}
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/${entryScript}"></script>
  </body>
</html>
`;
}

function generateSpeakerHtml(base: string): string {
  // An absolute base locates the deck up front; with a relative base ('./')
  // the deck is resolved next to the speaker page at runtime.
  const deckSrc = base.startsWith('/') ? ` src="${base}"` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Speaker — React Slides</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #111; color: #eee; font-family: system-ui, sans-serif; }
    .layout { display: grid; grid-template-columns: minmax(0, 2fr) minmax(320px, 0.7fr); grid-template-rows: 1fr auto; height: 100vh; gap: 10px; padding: 10px; }
    .current { grid-column: 1; grid-row: 1; border: 2px solid #38bdf8; border-radius: 6px; overflow: hidden; position: relative; background: #000; }
    .sidebar { grid-column: 2; grid-row: 1; display: grid; grid-template-rows: auto 1fr; gap: 10px; min-height: 0; }
    .next { padding: 16px; background: #1a1a1a; border: 1px solid #333; border-radius: 6px; font-size: 18px; line-height: 1.4; }
    .next strong { display: block; margin-bottom: 8px; color: #38bdf8; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; }
    .notes { padding: 16px; background: #1a1a1a; border-radius: 6px; overflow: auto; font-size: 20px; line-height: 1.6; }
    .notes:empty::after { content: 'No notes for this slide'; color: #555; font-style: italic; }
    .footer { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; padding: 6px 8px; border-top: 1px solid #333; font-size: 18px; }
    .timer { font-family: monospace; font-size: 28px; color: #38bdf8; }
    .label { position: absolute; top: 6px; left: 10px; font-size: 12px; color: #888; z-index: 1; text-transform: uppercase; letter-spacing: 1px; }
    iframe { width: 100%; height: 100%; border: none; }
  </style>
</head>
<body>
  <div class="layout">
    <div class="current">
      <span class="label">Current</span>
      <iframe id="frame-current"${deckSrc}></iframe>
    </div>
    <div class="sidebar">
      <div class="next" id="next">
        <strong>Next</strong>
        <span id="next-info">Waiting for slides…</span>
      </div>
      <div class="notes" id="notes"></div>
    </div>
    <div class="footer">
      <span id="info">Slide 1 / ?</span>
      <span class="timer" id="timer">00:00</span>
    </div>
  </div>
  <script type="module">
    const frameCurrent = document.getElementById('frame-current');
    if (!frameCurrent.hasAttribute('src')) {
      frameCurrent.src = location.pathname.replace(/speaker(\\.html)?\\/?$/, '');
    }
    const notesEl = document.getElementById('notes');
    const infoEl = document.getElementById('info');
    const nextInfoEl = document.getElementById('next-info');
    const timerEl = document.getElementById('timer');
    const startTime = Date.now();

    // Timer
    setInterval(() => {
      const s = Math.floor((Date.now() - startTime) / 1000);
      timerEl.textContent = String(Math.floor(s/60)).padStart(2,'0') + ':' + String(s%60).padStart(2,'0');
    }, 1000);

    // Keyboard: capture in speaker window, forward to current iframe
    const NAV_KEYS = ['ArrowRight','ArrowDown',' ','PageDown','ArrowLeft','ArrowUp','PageUp'];
    document.addEventListener('keydown', (e) => {
      if (!NAV_KEYS.includes(e.key)) return;
      e.preventDefault();
      try {
        const api = frameCurrent.contentWindow.__reactSlides;
        if (!api) return;
        if (['ArrowRight','ArrowDown',' ','PageDown'].includes(e.key)) {
          api.next();
        } else {
          api.prev();
        }
      } catch(err) { /* ignore */ }
    });

    // Poll current iframe for state changes and update speaker chrome
    let lastState = '';
    setInterval(() => {
      try {
        const doc = frameCurrent.contentDocument;
        if (!doc) return;
        const pres = doc.querySelector('[data-presentation]');
        if (!pres) return;

        const si = Number(pres.getAttribute('data-slide-index') || '0');
        const step = Number(pres.getAttribute('data-step-index') || '0');
        const total = Number(pres.getAttribute('data-total-slides') || '0');
        const stepsStr = pres.getAttribute('data-steps-for-slide') || '';
        const maxStep = stepsStr.split(',')[si] || '0';

        const stateKey = si + '-' + step;
        if (stateKey === lastState) return;
        lastState = stateKey;

        // Update info
        infoEl.textContent = 'Slide ' + (si+1) + ' / ' + total + '  ·  Step ' + step + '/' + maxStep;
        nextInfoEl.textContent = si + 1 < total
          ? 'Slide ' + (si + 2) + ' / ' + total
          : 'End of deck';

        // Update notes
        const activeSlide = doc.querySelector('[data-slide-active="true"]');
        const noteEl = activeSlide ? activeSlide.querySelector('[data-slide-notes]') : null;
        notesEl.innerHTML = noteEl ? noteEl.innerHTML : '';

      } catch(err) { /* cross-origin or not ready */ }
    }, 200);
  </script>
</body>
</html>
`;
}
