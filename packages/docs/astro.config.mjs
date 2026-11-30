import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import { apiRefs, codeFrame } from './src/lib/code-frame.mjs'
import { getApiNames } from './src/lib/api-extract.mjs'
import { rehypeApiRefs } from './src/lib/rehype-api-refs.mjs'
import { inlayHints } from './src/lib/inlay-hints.mjs'

const srcDir = fileURLToPath(new URL('./src', import.meta.url))

export default defineConfig({
  site: 'https://ten-james.github.io',
  base: '/react-slides/',
  integrations: [react(), mdx()],
  markdown: {
    shikiConfig: {
      theme: 'vesper',
      transformers: [apiRefs(getApiNames), inlayHints(getApiNames), codeFrame()],
    },
    rehypePlugins: [rehypeApiRefs(getApiNames)],
  },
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
        '@phosphor-icons/react',
      ],
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'shiki'],
    },
  },
})
