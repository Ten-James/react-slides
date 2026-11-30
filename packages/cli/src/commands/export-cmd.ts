import { PDFDocument } from 'pdf-lib';
import { build as viteBuild } from 'vite';
import type { InlineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { preview } from 'vite';
import path from 'node:path';
import fs from 'node:fs';
import { loadConfig, withUserViteConfig } from '../config.js';
import { resolveEntry } from '../resolve-entry.js';
import { reactSlidesPlugin, generateIndexHtml, resolveThemeHref } from '../vite-plugin.js';
import type { BrowserType } from 'playwright';

async function mergePdfs(inputPaths: string[], outputPath: string): Promise<void> {
  const merged = await PDFDocument.create();
  for (const p of inputPaths) {
    const bytes = fs.readFileSync(p);
    const doc = await PDFDocument.load(bytes);
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    for (const page of pages) merged.addPage(page);
  }
  fs.writeFileSync(outputPath, await merged.save());
}

/** Options for `exportPresentation()` and `react-slides export`. */
export interface ExportOptions {
  format?: 'pdf' | 'html';
  out?: string;
  width?: number;
  height?: number;
}

/** Exports the deck to PDF (needs Playwright) or static HTML. Same as `react-slides export`. */
export async function exportPresentation(
  entry?: string,
  options: ExportOptions = {},
): Promise<void> {
  const config = await loadConfig();
  const resolvedEntry = resolveEntry(entry ?? config.entry);
  const format = options.format ?? 'pdf';
  const width = options.width ?? config.viewport?.width ?? 1920;
  const height = options.height ?? config.viewport?.height ?? 1080;

  if (format === 'html') {
    console.log('  Static HTML export — not implemented yet.');
    return;
  }

  // Dynamic import — playwright is an optional dependency
  let chromium: BrowserType;
  try {
    const { createRequire } = await import('node:module');
    const req = createRequire(path.resolve(process.cwd(), 'package.json'));
    const pwPath = req.resolve('playwright');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pw = await import(pwPath) as any;
    chromium = (pw.default ?? pw).chromium;
  } catch {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pw = await import('playwright') as any;
      chromium = (pw.default ?? pw).chromium;
    } catch {
      console.error('  PDF export requires playwright.');
      console.error('  Install: pnpm add -D playwright && npx playwright install chromium');
      process.exit(1);
    }
  }

  const outPath = path.resolve(options.out ?? 'slides.pdf');

  console.log();
  console.log('  Exporting to PDF...');
  console.log(`  Entry:    ${resolvedEntry}`);
  console.log(`  Viewport: ${width}x${height}`);
  console.log(`  Output:   ${outPath}`);

  // 1. Build static HTML
  const root = process.cwd();
  const buildDir = path.resolve(root, '.react-slides-export-build');
  const indexHtmlPath = path.resolve(root, 'index.html');
  const hadExisting = fs.existsSync(indexHtmlPath);
  if (!hadExisting) {
    fs.writeFileSync(
      indexHtmlPath,
      generateIndexHtml('.react-slides-entry.jsx', resolveThemeHref(root, resolvedEntry)),
      'utf-8',
    );
  }

  const viteConfig: InlineConfig = withUserViteConfig(
    {
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [
        react(),
        reactSlidesPlugin({ entry: resolvedEntry }),
      ],
    },
    config,
  );
  // Always build into the temporary directory, whatever outDir the config sets.
  viteConfig.build = { ...viteConfig.build, outDir: buildDir, emptyOutDir: true };

  try {
    await viteBuild(viteConfig);
  } finally {
    if (!hadExisting && fs.existsSync(indexHtmlPath)) {
      try { fs.unlinkSync(indexHtmlPath); } catch { /* ignore */ }
    }
  }

  // 2. Serve built files (under the same base the build was made with)
  const server = await preview({
    root,
    base: viteConfig.base,
    preview: { port: 0, strictPort: false },
    build: { outDir: buildDir },
    configFile: false,
  });

  const address = server.httpServer.address();
  const port = typeof address === 'object' && address ? address.port : 4173;
  const url = server.resolvedUrls?.local[0] ?? `http://localhost:${port}/`;

  console.log(`  Built & serving at ${url}`);

  // 3. Capture with Playwright
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width, height } });

  try {
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-presentation]', { timeout: 10000 });
    // Wait for fonts/shiki to load
    await page.waitForTimeout(2000);

    let pageCount = 0;

    // Navigate through each slide+step, printing each as a PDF page.
    // Playwright's page.pdf() with @page CSS captures the live DOM directly — no screenshots.
    // We collect per-step PDFs and merge them at the end.
    const tmpDir = fs.mkdtempSync(path.join(path.dirname(outPath), '.rs-pdf-'));
    const pdfParts: string[] = [];
    let lastState = '';

    // Inject print styles: each view = one page at exact viewport size
    await page.addStyleTag({
      content: `@media print { @page { size: ${width}px ${height}px; margin: 0; } body { margin: 0; } }`,
    });

    while (true) {
      const currentState = await page.evaluate(() => {
        const el = document.querySelector('[data-presentation]');
        return `${el?.getAttribute('data-slide-index')}-${el?.getAttribute('data-step-index')}`;
      });

      if (currentState === lastState) break;
      lastState = currentState;

      pageCount++;
      const partPath = path.join(tmpDir, `${pageCount}.pdf`);
      await page.pdf({
        path: partPath,
        width: `${width}px`,
        height: `${height}px`,
        printBackground: true,
        margin: { top: 0, right: 0, bottom: 0, left: 0 },
      });
      pdfParts.push(partPath);
      console.log(`  Captured page ${pageCount} (${currentState})`);

      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(250);
    }

    // Merge per-step PDFs into one
    if (pdfParts.length === 1) {
      fs.renameSync(pdfParts[0]!, outPath);
    } else {
      await mergePdfs(pdfParts, outPath);
    }

    // Cleanup tmp
    for (const f of pdfParts) {
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });

    console.log();
    console.log(`  PDF exported: ${outPath} (${pageCount} pages)`);
    console.log();
  } finally {
    await browser.close();
    server.httpServer.close();
    // Cleanup build dir
    fs.rmSync(buildDir, { recursive: true, force: true });
  }
}
