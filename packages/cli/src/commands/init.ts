import path from 'node:path';
import fs from 'node:fs';

/** Options for `init()` and `react-slides init`. */
export interface InitOptions {
  template?: 'minimal' | 'full';
}

/**
 * Scaffold a new react-slides presentation project.
 *
 * Creates the target directory (if needed) and writes starter files
 * based on the chosen template.
 */
export async function init(dir?: string, options: InitOptions = {}): Promise<void> {
  const template = options.template ?? 'minimal';
  const targetDir = path.resolve(process.cwd(), dir ?? 'my-slides');
  const dirName = path.basename(targetDir);

  if (fs.existsSync(targetDir)) {
    const contents = fs.readdirSync(targetDir);
    if (contents.length > 0) {
      throw new Error(
        `Directory "${dirName}" already exists and is not empty. ` +
        `Choose a different name or remove the existing directory.`,
      );
    }
  } else {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Write package.json
  const packageJson = {
    name: dirName,
    version: '0.0.1',
    private: true,
    type: 'module',
    scripts: {
      dev: 'react-slides dev',
      build: 'react-slides build',
      export: 'react-slides export',
    },
    dependencies: {
      react: '^19.0.0',
      'react-dom': '^19.0.0',
      '@react-slides/core': 'latest',
      '@react-slides/viewer': 'latest',
    },
    devDependencies: {
      '@react-slides/cli': 'latest',
      typescript: '^5.5.0',
      '@types/react': '^19.0.0',
      '@types/react-dom': '^19.0.0',
    },
  };

  fs.writeFileSync(
    path.join(targetDir, 'package.json'),
    JSON.stringify(packageJson, null, 2) + '\n',
    'utf-8',
  );

  // Write tsconfig.json
  const tsconfig = {
    compilerOptions: {
      target: 'ES2022',
      module: 'ESNext',
      moduleResolution: 'bundler',
      jsx: 'react-jsx',
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      isolatedModules: true,
    },
    include: template === 'full' ? ['src', 'react-slides.config.ts'] : ['.'],
  };

  fs.writeFileSync(
    path.join(targetDir, 'tsconfig.json'),
    JSON.stringify(tsconfig, null, 2) + '\n',
    'utf-8',
  );

  if (template === 'full') {
    // Full template: src/ directory with slides and theme
    fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });
    fs.mkdirSync(path.join(targetDir, 'public', 'images'), { recursive: true });

    fs.writeFileSync(
      path.join(targetDir, 'src', 'slides.tsx'),
      generateSlidesTemplate(),
      'utf-8',
    );

    fs.writeFileSync(
      path.join(targetDir, 'src', 'theme.css'),
      generateThemeCss(),
      'utf-8',
    );
  } else {
    // Minimal template: slides.tsx and theme.css at root
    fs.writeFileSync(
      path.join(targetDir, 'slides.tsx'),
      generateSlidesTemplate(),
      'utf-8',
    );

    fs.writeFileSync(
      path.join(targetDir, 'theme.css'),
      generateThemeCss(),
      'utf-8',
    );
  }

  const entry = template === 'full' ? 'src/slides.tsx' : 'slides.tsx';
  fs.writeFileSync(
    path.join(targetDir, 'react-slides.config.ts'),
    generateConfigTemplate(entry),
    'utf-8',
  );

  console.log();
  console.log(`  Project scaffolded in ${targetDir}`);
  console.log();
  console.log('  Next steps:');
  console.log();
  console.log(`    cd ${dirName}`);
  console.log('    pnpm install');
  console.log('    pnpm dev');
  console.log();
}

function generateSlidesTemplate(): string {
  return `import { Slide, Fragment } from '@react-slides/core'

export default function MySlides() {
  return (
    <>
      <Slide>
        <h1>Welcome</h1>
        <Fragment>
          <p>Built with react-slides</p>
        </Fragment>
      </Slide>

      <Slide>
        <h2>Second Slide</h2>
        <Fragment step={1}>
          <p>First point</p>
        </Fragment>
        <Fragment step={2}>
          <p>Second point</p>
        </Fragment>
      </Slide>

      <Slide>
        <h2>Thank You</h2>
      </Slide>
    </>
  )
}
`;
}

function generateConfigTemplate(entry: string): string {
  return `import { defineConfig } from '@react-slides/cli'
import { keyboard, touch } from '@react-slides/viewer'

export default defineConfig({
  entry: '${entry}',
  viewport: { width: 1920, height: 1080 },
  controls: [keyboard(), touch()],
  plugins: [],
})
`;
}

function generateThemeCss(): string {
  return `*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body, #root {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

:root {
  --slide-bg: #1a1a2e;
  --slide-fg: #eee;
  --accent: #e94560;
}

body {
  background: var(--slide-bg);
  color: var(--slide-fg);
}

h1, h2, h3 {
  color: var(--accent);
}
`;
}
