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
          label: 'Docs',
          items: [
            { label: 'cli', autogenerate: { directory: 'docs/cli' }, collapsed: true },
            { label: 'components', autogenerate: { directory: 'docs/components' }, collapsed: true },
            //{ label: 'core', autogenerate: { directory: 'docs/core' }, collapsed: true },
            { label: 'plugin-mermaid', autogenerate: { directory: 'docs/plugin-mermaid' }, collapsed: true },
            { label: 'plugin-motion', autogenerate: { directory: 'docs/plugin-motion' }, collapsed: true },
            { label: 'plugin-shiki', autogenerate: { directory: 'docs/plugin-shiki' }, collapsed: true },
            { label: 'themes', autogenerate: { directory: 'docs/themes' }, collapsed: true },
            { label: 'viewer', autogenerate: { directory: 'docs/viewer' }, collapsed: true },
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
