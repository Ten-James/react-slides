import type { ControlAdapter, NavigationActions } from '@react-slides/core';

interface RemoteMessage {
  action: 'next' | 'prev' | 'goTo';
  slide?: number;
  step?: number;
}

export function remoteControl(url: string): ControlAdapter {
  return {
    name: 'remote-control',
    setup(actions: NavigationActions) {
      let ws: WebSocket | null = null;
      let disposed = false;

      function connect() {
        if (disposed) return;

        ws = new WebSocket(url);

        ws.addEventListener('message', (event: MessageEvent) => {
          try {
            const msg = JSON.parse(String(event.data)) as RemoteMessage;
            switch (msg.action) {
              case 'next':
                actions.next();
                break;
              case 'prev':
                actions.prev();
                break;
              case 'goTo':
                if (msg.slide !== undefined) {
                  actions.goTo(msg.slide, msg.step);
                }
                break;
            }
          } catch {
            // Ignore malformed messages
          }
        });

        ws.addEventListener('close', () => {
          if (!disposed) {
            // Reconnect after a delay
            setTimeout(connect, 1000);
          }
        });

        ws.addEventListener('error', () => {
          ws?.close();
        });
      }

      connect();

      return () => {
        disposed = true;
        ws?.close();
      };
    },
  };
}
