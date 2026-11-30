import type { ControlAdapter, NavigationActions } from '@react-slides/core';

/** Keys (as `KeyboardEvent.key` values) bound to each action by `keyboard()`. */
export interface KeyMap {
  next: string[];
  prev: string[];
  overview: string[];
}

const DEFAULT_KEYMAP: KeyMap = {
  next: ['ArrowRight', 'ArrowDown', ' ', 'PageDown'],
  prev: ['ArrowLeft', 'ArrowUp', 'PageUp'],
  overview: ['Escape'],
};

export function keyboard(customKeymap?: Partial<KeyMap>): ControlAdapter {
  const keymap: KeyMap = {
    next: customKeymap?.next ?? DEFAULT_KEYMAP.next,
    prev: customKeymap?.prev ?? DEFAULT_KEYMAP.prev,
    overview: customKeymap?.overview ?? DEFAULT_KEYMAP.overview,
  };

  return {
    name: 'keyboard',
    setup(actions: NavigationActions) {
      const handler = (e: KeyboardEvent) => {
        if (keymap.next.includes(e.key)) {
          e.preventDefault();
          actions.next();
        } else if (keymap.prev.includes(e.key)) {
          e.preventDefault();
          actions.prev();
        } else if (keymap.overview.includes(e.key)) {
          e.preventDefault();
          actions.setMode('overview');
        }
      };

      window.addEventListener('keydown', handler);
      return () => {
        window.removeEventListener('keydown', handler);
      };
    },
  };
}
