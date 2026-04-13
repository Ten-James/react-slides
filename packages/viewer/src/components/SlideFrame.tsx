import type { CSSProperties, ReactNode } from 'react';

export interface SlideFrameProps {
  slideIndex: number;
  step?: number;
  width: number;
  height: number;
  interactive?: boolean;
}

const NATIVE_WIDTH = 1920;
const NATIVE_HEIGHT = 1080;

/**
 * Renders a slide at fixed dimensions. Useful for thumbnails and previews.
 * Scales the slide content to fit the given width/height.
 */
export function SlideFrame({
  slideIndex,
  step,
  width,
  height,
  interactive = false,
}: SlideFrameProps): ReactNode {
  const scaleFactor = Math.min(width / NATIVE_WIDTH, height / NATIVE_HEIGHT);

  const containerStyle: CSSProperties = {
    width: `${width}px`,
    height: `${height}px`,
    overflow: 'hidden',
    position: 'relative',
    pointerEvents: interactive ? 'auto' : 'none',
    userSelect: interactive ? 'auto' : 'none',
  };

  const innerStyle: CSSProperties = {
    width: `${NATIVE_WIDTH}px`,
    height: `${NATIVE_HEIGHT}px`,
    transform: `scale(${scaleFactor})`,
    transformOrigin: 'top left',
    position: 'absolute',
    top: 0,
    left: 0,
  };

  return (
    <div style={containerStyle} data-slide-index={slideIndex} data-step={step}>
      <div style={innerStyle}>
        {/* Slide content rendered by the presentation context */}
      </div>
    </div>
  );
}
