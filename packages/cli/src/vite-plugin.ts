import type { Plugin } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface ReactSlidesPluginOptions {
  entry: string;
  speaker?: boolean;
}

export function reactSlidesPlugin(options: ReactSlidesPluginOptions): Plugin {
  const { entry, speaker = false } = options;
  let root = '';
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

    config(userConfig, { command }) {
      root = userConfig.root ? path.resolve(userConfig.root) : process.cwd();

      // Main entry — renders user's slides, supports ?slide=N&step=S for external navigation
      writeTmp('.react-slides-entry.jsx', `
import React from 'react';
import { createRoot } from 'react-dom/client';
import SlidesComponent from ${JSON.stringify(entry)};
import { PresentationViewer, keyboard, touch } from '@react-slides/viewer';

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element');
createRoot(container).render(
  React.createElement(
    PresentationViewer,
    { controls: [keyboard(), touch()] },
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

      if (speaker) {
        writeTmp('speaker.html', generateSpeakerHtml());
      }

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

    configureServer(server) {
      if (!speaker) return;
      // Redirect /speaker to /speaker.html (Vite serves .html files natively)
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/speaker' || req.url === '/speaker/') {
          req.url = '/speaker.html';
        }
        next();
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

function generateSpeakerHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Speaker — React Slides</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #111; color: #eee; font-family: system-ui, sans-serif; }
    .layout { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr auto; height: 100vh; gap: 8px; padding: 8px; }
    .prev { grid-column: 1; grid-row: 1; border: 2px solid #333; border-radius: 6px; overflow: hidden; opacity: 0.6; position: relative; }
    .current { grid-column: 2; grid-row: 1; border: 2px solid #38bdf8; border-radius: 6px; overflow: hidden; position: relative; }
    .next { grid-column: 1; grid-row: 2; border: 2px solid #333; border-radius: 6px; overflow: hidden; opacity: 0.6; position: relative; }
    .notes { grid-column: 2; grid-row: 2; padding: 16px; background: #1a1a1a; border-radius: 6px; overflow: auto; font-size: 20px; line-height: 1.6; }
    .notes:empty::after { content: 'No notes for this slide'; color: #555; font-style: italic; }
    .footer { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; padding: 6px 8px; border-top: 1px solid #333; font-size: 18px; }
    .timer { font-family: monospace; font-size: 28px; color: #38bdf8; }
    .label { position: absolute; top: 6px; left: 10px; font-size: 12px; color: #888; z-index: 1; text-transform: uppercase; letter-spacing: 1px; }
    iframe { width: 100%; height: 100%; border: none; }
  </style>
</head>
<body>
  <div class="layout">
    <div class="prev">
      <span class="label">Previous</span>
      <iframe id="frame-prev" src="/?slide=0&step=0"></iframe>
    </div>
    <div class="current">
      <span class="label">Current</span>
      <iframe id="frame-current" src="/"></iframe>
    </div>
    <div class="next">
      <span class="label">Next</span>
      <iframe id="frame-next" src="/?slide=1&step=0"></iframe>
    </div>
    <div class="notes" id="notes"></div>
    <div class="footer">
      <span id="info">Slide 1 / ?</span>
      <span class="timer" id="timer">00:00</span>
    </div>
  </div>
  <script type="module">
    const frameCurrent = document.getElementById('frame-current');
    const framePrev = document.getElementById('frame-prev');
    const frameNext = document.getElementById('frame-next');
    const notesEl = document.getElementById('notes');
    const infoEl = document.getElementById('info');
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
        frameCurrent.contentWindow.document.dispatchEvent(
          new KeyboardEvent('keydown', { key: e.key, bubbles: true })
        );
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

        // Update notes
        const activeSlide = doc.querySelector('[data-slide-active="true"]');
        const noteEl = activeSlide ? activeSlide.querySelector('[data-slide-notes]') : null;
        notesEl.innerHTML = noteEl ? noteEl.innerHTML : '';

        // Update prev/next iframes via goTo API
        const prevIdx = Math.max(0, si - 1);
        const nextIdx = Math.min(si + 1, total - 1);

        try {
          const prevApi = framePrev.contentWindow.__reactSlides;
          if (prevApi) prevApi.goTo(prevIdx, 0);
        } catch(e) {}

        try {
          const nextApi = frameNext.contentWindow.__reactSlides;
          if (nextApi) nextApi.goTo(nextIdx, 0);
        } catch(e) {}

      } catch(err) { /* cross-origin or not ready */ }
    }, 200);
  </script>
</body>
</html>
`;
}
