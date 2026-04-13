// Components
export { PresentationViewer } from './components/PresentationViewer.js';
export { SlideFrame } from './components/SlideFrame.js';
export { OverviewGrid } from './components/OverviewGrid.js';
export { SpeakerView } from './components/SpeakerView.js';

// Controls
export { keyboard } from './controls/keyboard.js';
export { touch } from './controls/touch.js';
export { hashRouter } from './controls/hash-router.js';
export { remoteControl } from './controls/remote-control.js';

// Plugins
export { presenterMode } from './plugins/presenter-mode.js';
export { autoplay } from './plugins/autoplay.js';

// Hooks
export { useViewport } from './hooks/use-viewport.js';
export { useFullscreen } from './hooks/use-fullscreen.js';

// Types
export type { PresentationViewerProps } from './components/PresentationViewer.js';
export type { SlideFrameProps } from './components/SlideFrame.js';
export type { OverviewGridProps } from './components/OverviewGrid.js';
export type { SpeakerViewProps } from './components/SpeakerView.js';
export type { KeyMap } from './controls/keyboard.js';
export type { TouchOptions } from './controls/touch.js';
export type { PresenterModeOptions } from './plugins/presenter-mode.js';
export type { ViewportState } from './hooks/use-viewport.js';
export type { FullscreenState } from './hooks/use-fullscreen.js';
