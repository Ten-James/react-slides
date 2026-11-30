import type { ControlAdapter, NavigationActions } from '@react-slides/core';

/** Options for the `touch()` swipe control. */
export interface TouchOptions {
  swipeThreshold?: number;
  direction?: 'horizontal' | 'vertical' | 'both';
}

export function touch(options?: TouchOptions): ControlAdapter {
  const threshold = options?.swipeThreshold ?? 50;
  const direction = options?.direction ?? 'horizontal';

  return {
    name: 'touch',
    setup(actions: NavigationActions) {
      let startX = 0;
      let startY = 0;

      const onTouchStart = (e: TouchEvent) => {
        const first = e.touches[0];
        if (first) {
          startX = first.clientX;
          startY = first.clientY;
        }
      };

      const onTouchEnd = (e: TouchEvent) => {
        const last = e.changedTouches[0];
        if (!last) return;

        const deltaX = last.clientX - startX;
        const deltaY = last.clientY - startY;
        const absDeltaX = Math.abs(deltaX);
        const absDeltaY = Math.abs(deltaY);

        if (direction === 'horizontal' || direction === 'both') {
          if (absDeltaX >= threshold && absDeltaX > absDeltaY) {
            if (deltaX < 0) {
              actions.next();
            } else {
              actions.prev();
            }
            return;
          }
        }

        if (direction === 'vertical' || direction === 'both') {
          if (absDeltaY >= threshold && absDeltaY > absDeltaX) {
            if (deltaY < 0) {
              actions.next();
            } else {
              actions.prev();
            }
          }
        }
      };

      window.addEventListener('touchstart', onTouchStart, { passive: true });
      window.addEventListener('touchend', onTouchEnd, { passive: true });

      return () => {
        window.removeEventListener('touchstart', onTouchStart);
        window.removeEventListener('touchend', onTouchEnd);
      };
    },
  };
}
