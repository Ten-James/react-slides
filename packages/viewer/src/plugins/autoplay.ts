import type { Plugin, PluginContext, NavigationActions } from '@react-slides/core';

export function autoplay(interval: number): Plugin {
  return {
    name: 'autoplay',
    setup(ctx: PluginContext) {
      let timer: ReturnType<typeof setInterval> | null = null;

      // Register an internal control adapter to gain NavigationActions
      ctx.registerControl({
        name: 'autoplay-internal',
        setup(actions: NavigationActions) {
          timer = setInterval(() => {
            actions.next();
          }, interval);

          return () => {
            if (timer !== null) {
              clearInterval(timer);
              timer = null;
            }
          };
        },
      });

      return () => {
        if (timer !== null) {
          clearInterval(timer);
          timer = null;
        }
      };
    },
  };
}
