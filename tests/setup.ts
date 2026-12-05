import ws from "ws";
(globalThis as unknown as { WebSocket: unknown }).WebSocket = ws;
