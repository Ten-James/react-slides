# @react-slides/docs

Astro + Starlight docs site for the react-slides monorepo.

## Develop

```bash
pnpm docs:dev      # Astro dev server on http://localhost:4321
pnpm docs:build    # static build → packages/docs/dist
pnpm docs:preview  # serve the production build
```

## Adding a live demo

The "Preview" tab in `<Demo>` is rendered inside an iframe pointing at
`/preview?demo=<id>`. Each demo is a static React component registered in
`src/components/demo-registry.tsx`.

To add one:

1. Append a new entry to `DEMOS` in `src/components/demo-registry.tsx`:

   ```tsx
   'my-cool-demo': {
     steps: 2,
     render: () => (
       <>
         <h2 style={{ color: 'var(--rs-fg)' }}>Cool demo</h2>
         <Fragment><p>Step one</p></Fragment>
         <Fragment><p>Step two</p></Fragment>
       </>
     ),
   },
   ```

2. Reference it from MDX:

   ```mdx
   import Demo from '~/components/Demo.astro'

   <Demo
     demoId="my-cool-demo"
     code={`<Slide>...</Slide>`}
   />
   ```

The pattern keeps all React JSX out of MDX prop expressions so Astro's
SSR pass never tries to render context-dependent components like
`<Fragment>` or `<MotionFragment>` outside of their `<Slide>`.

## Auto-generated type reference

`pnpm --filter @react-slides/docs gen:api` runs typedoc over every public
package and writes the result to `src/content/docs/api/generated/`.
The build script does this automatically before `astro build`.

## Deploy

`.github/workflows/docs.yml` builds and publishes to GitHub Pages on
every push to `main`. Adjust `SITE_BASE` in `astro.config.mjs` if your
repository is not named `react-slides`.
