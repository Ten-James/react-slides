import type { ControlAdapter, NavigationActions } from '@react-slides/core';

function parseHash(hash: string): { slide: number; step?: number } | null {
  const match = /^#\/slide\/(\d+)(?:\/(\d+))?$/.exec(hash);
  if (!match) return null;
  const slide = Number(match[1]);
  const step = match[2] !== undefined ? Number(match[2]) : undefined;
  return { slide, step };
}

export function hashRouter(): ControlAdapter {
  return {
    name: 'hash-router',
    setup(actions: NavigationActions) {
      const syncFromHash = () => {
        const parsed = parseHash(window.location.hash);
        if (parsed) {
          actions.goTo(parsed.slide, parsed.step);
        }
      };

      // Read current hash on setup
      syncFromHash();

      window.addEventListener('hashchange', syncFromHash);

      return () => {
        window.removeEventListener('hashchange', syncFromHash);
      };
    },
  };
}
