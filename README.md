# react-slides

React components for slide decks — progressive reveals, code steps, diagrams, and themes. Built on a small presentation state machine with a Vite dev server.

**Documentation:** https://ten-james.github.io/react-slides/

## Quick start

```bash
pnpm dlx @react-slides/cli init my-slides
cd my-slides
pnpm install
pnpm dev
```

Open the URL printed in the terminal. Use **→** / **Space** for next step, **←** for previous, **Esc** for overview.

## Example

`slides.tsx` (created by `init`):

```tsx
import { Slide, Fragment } from '@react-slides/core'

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
        <h2>Fragments</h2>
        <Fragment step={1}>
          <p>First point</p>
        </Fragment>
        <Fragment step={2}>
          <p>Second point</p>
        </Fragment>
      </Slide>

      <Slide>
        <h2>Thank you</h2>
      </Slide>
    </>
  )
}
```

Optional styling: add `theme.css` (also scaffolded) or wire `@react-slides/themes` for built-in themes.

```bash
pnpm dlx @react-slides/cli init my-slides --template full
```

## Commands

| Command | Description |
| --- | --- |
| `react-slides dev` | Dev server with HMR |
| `react-slides build` | Static export to `dist/` |
| `react-slides preview` | Serve the `dist/` build locally |
| `react-slides export` | PDF or HTML export (PDF needs Playwright) |

## This repository

Monorepo of packages (`core`, `viewer`, `cli`, plugins, docs). Requires Node 20+ and pnpm 9.

```bash
pnpm install
pnpm dev          # example deck in packages/example
pnpm docs:dev     # docs at http://localhost:4321/react-slides/
```

## License

[MIT](./LICENSE.md)
