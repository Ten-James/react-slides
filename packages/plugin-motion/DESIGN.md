# @react-slides/plugin-motion

Framer Motion animation presets for Fragment and DiagramRegion transitions. Optional — core works with CSS-only animations. This adds physics-based, orchestrated motion.

**Dependencies:** `framer-motion`
**Peer dependencies:** `@react-slides/core`, `react`

---

## Exports

```
@react-slides/plugin-motion
  ├── presets:    fadeIn, fadeOut, slideUp, slideDown, slideLeft, slideRight,
  │              scaleIn, scaleOut, blur, typewriter
  ├── components: MotionFragment, MotionDiagramRegion
  └── utils:      createMotionPreset
```

---

## MotionFragment

Drop-in replacement for core's `<Fragment>`. Same props + `animation` prop for Framer Motion variants.

```tsx
interface MotionFragmentProps extends FragmentProps {
  animation?: MotionPreset | MotionConfig
}
```

```tsx
import { MotionFragment } from '@react-slides/plugin-motion'
import { fadeIn, slideUp } from '@react-slides/plugin-motion'

<Slide>
  <MotionFragment animation={fadeIn}>
    <h1>Fades in</h1>
  </MotionFragment>
  <MotionFragment animation={slideUp}>
    <p>Slides up</p>
  </MotionFragment>
  <MotionFragment animation={{ enter: slideUp, exit: fadeOut }}>
    <p>Slides up on enter, fades out on exit</p>
  </MotionFragment>
</Slide>
```

### How It Works

`MotionFragment` reads fragment visibility from `SlideContext` (same as core Fragment), then applies Framer Motion `animate`/`initial`/`exit` variants based on visibility state.

```tsx
function MotionFragment({ children, animation = fadeIn, ...fragmentProps }: MotionFragmentProps) {
  const { visible, entered, exited } = useFragmentState(fragmentProps)
  const variants = resolveVariants(animation)

  return (
    <motion.div
      initial={variants.hidden}
      animate={visible ? variants.visible : variants.hidden}
      exit={variants.exit}
      data-fragment-visible={visible}
    >
      {children}
    </motion.div>
  )
}
```

---

## Presets

Each preset is a `MotionPreset` object with `hidden`, `visible`, and optional `exit` variants.

```tsx
interface MotionPreset {
  hidden: MotionStyle
  visible: MotionStyle
  exit?: MotionStyle
  transition?: Transition
}
```

### Built-in Presets

```tsx
const fadeIn: MotionPreset = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  transition: { duration: 0.4 },
}

const slideUp: MotionPreset = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
  transition: { type: 'spring', stiffness: 300, damping: 30 },
}

const slideDown: MotionPreset = {
  hidden: { opacity: 0, y: -30 },
  visible: { opacity: 1, y: 0 },
  transition: { type: 'spring', stiffness: 300, damping: 30 },
}

const slideLeft: MotionPreset = {
  hidden: { opacity: 0, x: 50 },
  visible: { opacity: 1, x: 0 },
  transition: { type: 'spring', stiffness: 300, damping: 30 },
}

const slideRight: MotionPreset = {
  hidden: { opacity: 0, x: -50 },
  visible: { opacity: 1, x: 0 },
  transition: { type: 'spring', stiffness: 300, damping: 30 },
}

const scaleIn: MotionPreset = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 },
  transition: { type: 'spring', stiffness: 400, damping: 25 },
}

const blur: MotionPreset = {
  hidden: { opacity: 0, filter: 'blur(10px)' },
  visible: { opacity: 1, filter: 'blur(0px)' },
  transition: { duration: 0.5 },
}
```

### Custom Presets

```tsx
import { createMotionPreset } from '@react-slides/plugin-motion'

const bounceIn = createMotionPreset({
  hidden: { opacity: 0, scale: 0.3 },
  visible: { opacity: 1, scale: 1 },
  transition: { type: 'spring', stiffness: 500, damping: 15, bounce: 0.5 },
})
```

---

## MotionDiagramRegion

Drop-in replacement for core's `<DiagramRegion>` with Framer Motion animations.

```tsx
interface MotionDiagramRegionProps extends DiagramRegionProps {
  animation?: MotionPreset
}
```

```tsx
import { MotionDiagramRegion } from '@react-slides/plugin-motion'

<svg viewBox="0 0 800 600">
  <MotionDiagramRegion id="server" animation={fadeIn}>
    <rect x={50} y={200} width={150} height={100} />
  </MotionDiagramRegion>
  <MotionDiagramRegion id="database" animation={scaleIn}>
    <rect x={350} y={200} width={150} height={100} />
  </MotionDiagramRegion>
</svg>
```

Uses `motion.g` for SVG context. Reads visibility from `useDiagramRegion()`.

---

## Orchestration

Presets can include stagger for `FragmentGroup`:

```tsx
<MotionFragment animation={{ ...slideUp, stagger: 0.1 }}>
  <li>Item 1</li>   {/* delay: 0.0s */}
  <li>Item 2</li>   {/* delay: 0.1s */}
  <li>Item 3</li>   {/* delay: 0.2s */}
</MotionFragment>
```

Uses Framer Motion's `staggerChildren` under the hood.

---

## Overview Mode

Animations are skipped when `PresentationContext.mode === 'overview'`. All fragments render in final state. Avoids animation flood in grid view.

```tsx
const { mode } = usePresentation()
const shouldAnimate = mode === 'present'
```
