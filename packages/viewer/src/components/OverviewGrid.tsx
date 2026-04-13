import type { CSSProperties, ReactNode } from 'react';
import { usePresentation } from '@react-slides/core';
import { SlideFrame } from './SlideFrame.js';

export interface OverviewGridProps {
  columns?: number;
  gap?: number;
  className?: string;
}

/**
 * Grid view of all slides as thumbnails.
 * Clicking a thumbnail navigates to that slide and exits overview mode.
 */
export function OverviewGrid({
  columns = 4,
  gap = 16,
  className,
}: OverviewGridProps): ReactNode {
  const { totalSlides, goTo, setMode } = usePresentation();

  const gridStyle: CSSProperties = {
    display: 'grid',
    gridTemplateColumns: `repeat(${columns}, 1fr)`,
    gap: `${gap}px`,
    padding: `${gap}px`,
    overflow: 'auto',
    width: '100%',
    height: '100%',
  };

  const thumbnailStyle: CSSProperties = {
    cursor: 'pointer',
    border: '2px solid transparent',
    borderRadius: '4px',
    transition: 'border-color 0.2s',
    aspectRatio: '16 / 9',
  };

  const handleClick = (slideIndex: number) => {
    goTo(slideIndex);
    setMode('present');
  };

  const slides: ReactNode[] = [];
  for (let i = 0; i < totalSlides; i++) {
    slides.push(
      <div
        key={i}
        style={thumbnailStyle}
        onClick={() => handleClick(i)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick(i);
          }
        }}
      >
        <SlideFrame
          slideIndex={i}
          step={0}
          width={320}
          height={180}
        />
      </div>,
    );
  }

  return (
    <div className={className} style={gridStyle}>
      {slides}
    </div>
  );
}
