import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { Plugin, PresentationState } from '@react-slides/core';
import { SlideFrame } from './SlideFrame.js';

export interface SpeakerViewProps {
  connection: Plugin;
  className?: string;
}

interface SyncMessage {
  type: 'state-update';
  state: PresentationState;
}

/**
 * Presenter display showing current slide, next slide preview,
 * speaker notes, timer, and slide progress.
 */
export function SpeakerView({
  connection,
  className,
}: SpeakerViewProps): ReactNode {
  const [state, setState] = useState<PresentationState>({
    slideIndex: 0,
    stepIndex: 0,
    totalSlides: 0,
    stepsForSlide: [],
    mode: 'present',
  });

  const [elapsed, setElapsed] = useState(0);
  const [startTime] = useState(() => Date.now());

  // Listen for state updates via the BroadcastChannel
  // The channel name is derived from the connection plugin name or uses the default
  useEffect(() => {
    const channelName = connection.name === 'presenter-mode' ? 'react-slides' : connection.name;
    const bc = new BroadcastChannel(channelName);

    const handler = (event: MessageEvent) => {
      const msg = event.data as SyncMessage;
      if (msg.type === 'state-update') {
        setState(msg.state);
      }
    };

    bc.addEventListener('message', handler);
    return () => {
      bc.removeEventListener('message', handler);
      bc.close();
    };
  }, [connection.name]);

  // Timer updating every second
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime]);

  const formatTime = (seconds: number): string => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    const parts = [
      h > 0 ? String(h).padStart(2, '0') : null,
      String(m).padStart(2, '0'),
      String(s).padStart(2, '0'),
    ].filter(Boolean);
    return parts.join(':');
  };

  const containerStyle: CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gridTemplateRows: '1fr auto',
    gap: '16px',
    padding: '16px',
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a1a',
    color: '#ffffff',
    fontFamily: 'system-ui, sans-serif',
    boxSizing: 'border-box',
  };

  const currentSlideStyle: CSSProperties = {
    gridColumn: '1',
    gridRow: '1',
    border: '2px solid #444',
    borderRadius: '8px',
    overflow: 'hidden',
  };

  const sidebarStyle: CSSProperties = {
    gridColumn: '2',
    gridRow: '1',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  };

  const nextSlideStyle: CSSProperties = {
    border: '2px solid #333',
    borderRadius: '8px',
    overflow: 'hidden',
    opacity: 0.8,
  };

  const notesStyle: CSSProperties = {
    flex: 1,
    padding: '12px',
    backgroundColor: '#222',
    borderRadius: '8px',
    overflow: 'auto',
    fontSize: '14px',
    lineHeight: '1.6',
  };

  const footerStyle: CSSProperties = {
    gridColumn: '1 / -1',
    gridRow: '2',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 0',
    borderTop: '1px solid #333',
    fontSize: '18px',
  };

  const nextSlideIndex = Math.min(state.slideIndex + 1, Math.max(0, state.totalSlides - 1));

  return (
    <div className={className} style={containerStyle}>
      <div style={currentSlideStyle}>
        <SlideFrame
          slideIndex={state.slideIndex}
          step={state.stepIndex}
          width={960}
          height={540}
        />
      </div>

      <div style={sidebarStyle}>
        <div style={nextSlideStyle}>
          <SlideFrame
            slideIndex={nextSlideIndex}
            step={0}
            width={320}
            height={180}
          />
        </div>

        <div style={notesStyle}>
          <strong>Notes</strong>
          {/* Notes from SlideContext will be available when slides provide them */}
        </div>
      </div>

      <div style={footerStyle}>
        <span>
          Slide {state.slideIndex + 1} / {state.totalSlides}
        </span>
        <span>{formatTime(elapsed)}</span>
      </div>
    </div>
  );
}
