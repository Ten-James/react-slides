# @react-slides/viewer

Browser rendering layer. Takes core primitives and makes them displayable — viewport scaling, presentation modes, built-in control adapters, speaker view.

**Dependencies:** `@react-slides/core`
**Peer dependencies:** `react`, `react-dom`

---

## Exports

```
@react-slides/viewer
  ├── components: PresentationViewer, SpeakerView, OverviewGrid, SlideFrame
  ├── controls:   keyboard, touch, hashRouter, remoteControl
  ├── plugins:    presenterMode, autoplay
  └── hooks:      useViewport, useFullscreen
```

---

## PresentationViewer

Wraps `<Presentation>` from core with viewport scaling and rendering logic. Main entry point for displaying slides in browser.

```tsx
interface PresentationViewerProps extends PresentationProps {
  viewport?: { width: number; height: number }  // default: 1920x1080
  className?: string
  style?: CSSProperties
}
```

```tsx
import { PresentationViewer } from '@react-slides/viewer'
import { Slide, Fragment } from '@react-slides/core'

<PresentationViewer viewport={{ width: 1920, height: 1080 }}>
  <Slide>
    <h1>Title</h1>
    <Fragment><p>Subtitle</p></Fragment>
  </Slide>
</PresentationViewer>
```

### Viewport Scaling

Content authored at fixed dimensions. Framework scales to fit any screen.

```tsx
<div
  style={{
    width: `${width}px`,
    height: `${height}px`,
    transform: `scale(${scaleFactor})`,
    transformOrigin: 'top left',
  }}
>
  {activeSlide}
</div>
```

`scaleFactor` = `min(windowWidth / width, windowHeight / height)`

Aspect ratio options:
```tsx
<PresentationViewer viewport={{ width: 1920, height: 1080 }}>  {/* 16:9 */}
<PresentationViewer viewport={{ width: 1024, height: 768 }}>   {/* 4:3 */}
```

### `useViewport` Hook

```tsx
function useViewport(): {
  width: number
  height: number
  scaleFactor: number
  isFullscreen: boolean
}
```

---

## SlideFrame

Wrapper that renders a slide at fixed dimensions without scaling. Useful for thumbnails, overview grid, speaker view previews.

```tsx
interface SlideFrameProps {
  slideIndex: number
  step?: number
  width: number              // render width in px
  height: number
  interactive?: boolean      // default false — no click/key handling
}
```

---

## Control Adapters

Concrete implementations of core's `ControlAdapter` interface.

### keyboard

```tsx
function keyboard(keymap?: Partial<KeyMap>): ControlAdapter
```

Default keymap:
- Next: `ArrowRight`, `ArrowDown`, `Space`, `PageDown`
- Prev: `ArrowLeft`, `ArrowUp`, `PageUp`
- Overview: `Escape`

Custom keymap merges with defaults:
```tsx
keyboard({ next: ['ArrowRight', 'Enter'], prev: ['ArrowLeft', 'Backspace'] })
```

### touch

```tsx
function touch(options?: TouchOptions): ControlAdapter
```

Swipe-based navigation. Options: `swipeThreshold`, `direction` ('horizontal' | 'vertical' | 'both').

### hashRouter

```tsx
function hashRouter(): ControlAdapter
```

Syncs URL hash with slide state. Format: `#/slide/{index}`. Navigates to hash on page load.

### remoteControl

```tsx
function remoteControl(url: string): ControlAdapter
```

WebSocket adapter for remote control apps. Receives navigation commands from external source.

Note: Bluetooth presenter remotes emit `PageUp`/`PageDown` — just works with `keyboard()` adapter.

---

## Plugins

### presenterMode

Syncs two windows via `BroadcastChannel` (same origin) or WebSocket (cross-device).

```tsx
function presenterMode(options?: {
  role?: 'stage' | 'speaker'
  channel?: string            // BroadcastChannel name, default 'react-slides'
  wsUrl?: string              // WebSocket URL for cross-device
}): Plugin
```

Usage:
```tsx
// Main window (projector)
<PresentationViewer plugins={[presenterMode({ role: 'stage' })]}>

// Speaker window (laptop)
<SpeakerView connection={presenterMode({ role: 'speaker' })} />
```

### autoplay

```tsx
function autoplay(interval: number): Plugin
```

Auto-advances steps/slides on interval. Returns cleanup that clears timer.

---

## SpeakerView

Separate window/component showing presenter information.

```tsx
interface SpeakerViewProps {
  connection: Plugin           // presenterMode plugin instance
  className?: string
}
```

Displays:
- Current slide (full render)
- Next slide preview (via `SlideFrame`)
- Speaker notes (from `SlideContext.notes`)
- Timer / clock
- Slide count / progress

---

## OverviewGrid

Grid view of all slides. Clickable to navigate.

```tsx
interface OverviewGridProps {
  columns?: number             // default: 4
  gap?: number                 // default: 16px
  className?: string
}
```

Renders all slides as thumbnails via `SlideFrame`. Clicking a thumbnail navigates to that slide and exits overview mode.

---

## useFullscreen

```tsx
function useFullscreen(): {
  isFullscreen: boolean
  enter(): void
  exit(): void
  toggle(): void
}
```

Wraps Fullscreen API. Used by viewer for `F` key shortcut (when keyboard adapter active).
