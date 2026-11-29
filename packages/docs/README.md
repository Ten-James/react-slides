# @react-slides/docs

Documentation site for react-slides, built with Astro, MDX and a custom renderer (no docs theme).

**Documentation:** [https://ten-james.github.io/react-slides/](https://ten-james.github.io/react-slides/)

## Layout

- `src/content/docs/**/*.mdx`: pages. Frontmatter is `title` and optional `description`.
- `src/lib/nav.ts`: sidebar order. Guide and Examples are listed by hand; API pages are generated from the folders under `docs/<package>/`.
- `src/pages/index.astro`: landing page. Its live slides are in `src/components/landing/`.
- `src/components/Demo.astro`: Preview / Code panel for MDX. Demos are registered in `src/components/demo-registry.tsx` and render inline (no iframe).
- `src/styles/global.css`: design tokens, prose, code frames and the `.rs-stage` slide sandbox.
- `src/pages/search.json.ts`: search index for the `/` or Ctrl+K dialog.
