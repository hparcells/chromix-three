/** Address of the server's WebSocket. Typed as a literal so both ends must agree. */
export type WebSocketUrl = 'ws://127.0.0.1:7443';

/** Where the server listens for clients on Windows. */
export type WindowsPipe = '\\\\.\\pipe\\chromix-three';

/** File name, inside the home directory, of the socket used on macOS and Linux. */
export type SocketFileName = '.chromix-three.sock';

/** Client -> server. `path` is `ping` or a Chrome API path such as `chrome.tabs.query`. */
export interface ChromeRequest {
  path: string;
  args: unknown[];
}

/** Server -> client. `result` is null when the Chrome API returns nothing. */
export type Reply = { result: unknown } | { error: string };

/** Server -> extension. */
export type ExtensionRequest = ChromeRequest & { id: number };

/** Extension -> server: the reply to the request with the same `id`. */
export type ExtensionReply = Reply & { id: number };

/** Extension -> server: sent periodically so Chrome keeps the service worker running. */
export interface KeepAlive {
  type: 'keepalive';
}

export type ExtensionMessage = ExtensionReply | KeepAlive;
