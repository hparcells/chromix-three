/** Name Chrome knows the server by. Typed as a literal so both ends must agree. */
export type HostName = 'com.hunterparcells.chromix_three';

/** Where the server listens for clients on Windows. Ends with the username, because every account shares the same pipes. */
export type WindowsPipe = `\\\\.\\pipe\\chromix-three-${string}`;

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

/** Server -> extension: whether this server or another profile's receives the commands. */
export interface ServerStatus {
  status: 'connected' | 'otherProfile';
}

export type ServerMessage = ExtensionRequest | ServerStatus;

/** Extension -> server: the reply to the request with the same `id`. */
export type ExtensionReply = Reply & { id: number };
