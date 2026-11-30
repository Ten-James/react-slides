import type {
  Plugin,
  PluginContext,
  NavigationActions,
  PresentationState,
} from '@react-slides/core';

/** Options for the `presenterMode()` plugin. */
export interface PresenterModeOptions {
  role?: 'stage' | 'speaker';
  channel?: string;
}

interface SyncMessage {
  type: 'state-update';
  state: PresentationState;
}

export function presenterMode(options?: PresenterModeOptions): Plugin {
  const role = options?.role ?? 'stage';
  const channelName = options?.channel ?? 'react-slides';

  return {
    name: 'presenter-mode',
    setup(ctx: PluginContext) {
      const bc = new BroadcastChannel(channelName);

      if (role === 'stage') {
        // Stage broadcasts state changes to speaker windows
        const broadcastState = () => {
          const message: SyncMessage = {
            type: 'state-update',
            state: ctx.getState(),
          };
          bc.postMessage(message);
        };

        ctx.on('slideChange', broadcastState);
        ctx.on('stepChange', broadcastState);
        ctx.on('modeChange', broadcastState);

        return () => {
          bc.close();
        };
      }

      // Speaker role: receives state changes and navigates accordingly
      ctx.registerControl({
        name: 'presenter-mode-speaker',
        setup(actions: NavigationActions) {
          const handler = (event: MessageEvent) => {
            const msg = event.data as SyncMessage;
            if (msg.type === 'state-update') {
              actions.goTo(msg.state.slideIndex, msg.state.stepIndex);
              if (msg.state.mode !== ctx.getState().mode) {
                actions.setMode(msg.state.mode);
              }
            }
          };

          bc.addEventListener('message', handler);

          return () => {
            bc.removeEventListener('message', handler);
          };
        },
      });

      return () => {
        bc.close();
      };
    },
  };
}
