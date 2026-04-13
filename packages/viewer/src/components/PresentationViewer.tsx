import type { CSSProperties, ReactNode } from 'react';
import { Presentation } from '@react-slides/core';
import type { PresentationProps } from '@react-slides/core';
import { useViewport } from '../hooks/use-viewport.js';

export interface PresentationViewerProps extends PresentationProps {
  viewport?: { width: number; height: number };
  className?: string;
  style?: CSSProperties;
}

export function PresentationViewer({
  viewport = { width: 1920, height: 1080 },
  className,
  style,
  children,
  ...presentationProps
}: PresentationViewerProps): ReactNode {
  const { scaleFactor } = useViewport(viewport.width, viewport.height);

  const outerStyle: CSSProperties = {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...style,
  };

  const scaledWidth = viewport.width * scaleFactor;
  const scaledHeight = viewport.height * scaleFactor;

  const wrapperStyle: CSSProperties = {
    width: `${scaledWidth}px`,
    height: `${scaledHeight}px`,
    position: 'relative',
    overflow: 'hidden',
  };

  const innerStyle: CSSProperties = {
    width: `${viewport.width}px`,
    height: `${viewport.height}px`,
    transform: `scale(${scaleFactor})`,
    transformOrigin: 'top left',
    position: 'relative',
    overflow: 'hidden',
  };

  return (
    <div className={className} style={outerStyle}>
      <div style={wrapperStyle}>
        <div style={innerStyle}>
          <Presentation {...presentationProps}>
            {children}
          </Presentation>
        </div>
      </div>
    </div>
  );
}
