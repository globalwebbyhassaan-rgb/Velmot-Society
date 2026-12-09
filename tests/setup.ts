import ws from "ws";

// Node test environment shims for browser APIs used by the app.
(globalThis as unknown as { WebSocket: unknown }).WebSocket = ws;
(globalThis as unknown as { window: unknown }).window = globalThis;
