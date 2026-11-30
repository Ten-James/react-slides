import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

export const collections = {
  docs: defineCollection({
    loader: glob({
      pattern: '**/*.mdx',
      base: './src/content/docs',
      // `guide/themes.mdx` -> `guide/themes`, `docs/core/index.mdx` -> `docs/core`
      generateId: ({ entry }) =>
        entry
          .replace(/\.mdx$/, '')
          .replace(/(^|\/)index$/, '')
          .toLowerCase(),
    }),
    schema: z.object({
      title: z.string(),
      description: z.string().optional(),
    }),
  }),
}
