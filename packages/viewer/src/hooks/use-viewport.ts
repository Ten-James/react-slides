import { useCallback, useEffect, useState } from 'react';

/** Result of `useViewport()`: native slide size, the scale that fits the window, and fullscreen state. */
export interface ViewportState {
  width: number;
  height: number;
  scaleFactor: number;
  isFullscreen: boolean;
}

export function useViewport(
  viewportWidth = 1920,
  viewportHeight = 1080,
): ViewportState {
  const computeState = useCallback((): ViewportState => {
    const winWidth = window.innerWidth;
    const winHeight = window.innerHeight;
    const scaleFactor = Math.min(winWidth / viewportWidth, winHeight / viewportHeight);
    const isFullscreen = document.fullscreenElement !== null;

    return {
      width: viewportWidth,
      height: viewportHeight,
      scaleFactor,
      isFullscreen,
    };
  }, [viewportWidth, viewportHeight]);

  const [state, setState] = useState<ViewportState>(computeState);

  useEffect(() => {
    const handleResize = () => {
      setState(computeState());
    };

    const handleFullscreenChange = () => {
      setState(computeState());
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    // Recompute on mount in case dimensions changed
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [computeState]);

  return state;
}
