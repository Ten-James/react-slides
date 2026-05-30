import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'
import react from '@astrojs/react'

const srcDir = fileURLToPath(new URL('./src', import.meta.url))

export default defineConfig({
  site: 'https://ten-james.github.io',
  base: '/react-slides/',
  integrations: [
    react(),
    starlight({
      title: 'react-slides',
      description: 'React meta-framework for presentations. State machine + primitives.',
      social: {},
      sidebar: [
        {
          label: 'Guide',
          items: [
            { label: 'Getting Started', slug: 'guide/getting-started' },
            { label: 'Core Concepts', slug: 'guide/core-concepts' },
            { label: 'Writing Slides', slug: 'guide/writing-slides' },
            { label: 'Components', slug: 'guide/components' },
            { label: 'Themes', slug: 'guide/themes' },
            { label: 'Deployment', slug: 'guide/deployment' },
          ],
        },
        {
          label: 'API Reference',
          items: [
            { label: '@react-slides/core', slug: 'api/core' },
            { label: '@react-slides/components', slug: 'api/components' },
            { label: '@react-slides/viewer', slug: 'api/viewer' },
            { label: '@react-slides/themes', slug: 'api/themes' },
            { label: '@react-slides/plugin-motion', slug: 'api/plugin-motion' },
            { label: '@react-slides/plugin-shiki', slug: 'api/plugin-shiki' },
            { label: '@react-slides/plugin-mermaid', slug: 'api/plugin-mermaid' },
            { label: '@react-slides/cli', slug: 'api/cli' },
            {
              label: 'Generated types',
              autogenerate: { directory: 'api/generated' },
              collapsed: true,
            },
          ],
        },
        {
          label: 'Examples',
          items: [
            { label: 'Basic Presentation', slug: 'examples/basic' },
            { label: 'Code Stepper', slug: 'examples/code-stepper' },
            { label: 'Diagram Stepper', slug: 'examples/diagram-stepper' },
            { label: 'Motion', slug: 'examples/motion' },
            { label: 'Themed', slug: 'examples/themed' },
          ],
        },
      ],
      customCss: ['./src/styles/custom.css'],
    }),
  ],
  vite: {
    resolve: {
      alias: { '~': srcDir },
    },
    // Workspace packages export src/index.ts directly — let Vite compile them on demand.
    ssr: {
      noExternal: [
        '@react-slides/core',
        '@react-slides/components',
        '@react-slides/viewer',
        '@react-slides/themes',
        '@react-slides/plugin-motion',
        '@react-slides/plugin-shiki',
        '@react-slides/plugin-mermaid',
      ],
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'shiki'],
    },
  },
})
