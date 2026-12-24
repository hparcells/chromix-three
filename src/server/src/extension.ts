import type {
  ChromeRequest,
  ExtensionReply,
  ExtensionRequest,
  Reply,
  WebSocketUrl
} from '@chromix-three/shared';
import { once } from 'node:events';
import { WebSocketServer, type WebSocket } from 'ws';
import { parseJson } from './json.js';

const url: WebSocketUrl = 'ws://127.0.0.1:7443';
// Fixed by `key` in the extension manifest. Checking it stops web pages posing as the extension.
const extensionOrigin = 'chrome-extension://laahffnbipkngbbpegkhkkidmmbnhgod';
const replyTimeoutMs = 30_000;

interface PendingRequest {
  resolve: (reply: Reply) => void;
  timeout: NodeJS.Timeout;
}

const pending = new Map<number, PendingRequest>();
let extension: WebSocket | null = null;
// Not starting at 0 keeps a late reply to a previous server run from matching a new request.
let lastId = Date.now();

function isExtensionReply(message: unknown): message is ExtensionReply {
  return (
    typeof message === 'object' &&
    message !== null &&
    'id' in message &&
    typeof message.id === 'number' &&
    ('error' in message ? typeof message.error === 'string' : 'result' in message)
  );
}

/** Replies to a request, unless that already happened. */
function settle(id: number, reply: Reply): void {
  const request = pending.get(id);
  if (request) {
    clearTimeout(request.timeout);
    pending.delete(id);
    request.resolve(reply);
  }
}

function handleMessage(data: Buffer): void {
  const message = parseJson(data.toString());
  if (isExtensionReply(message)) {
    const { id, ...reply } = message;
    settle(id, reply);
  }
}

function handleClose(): void {
  extension = null;
  console.log('Extension disconnected');
  for (const id of pending.keys()) {
    settle(id, { error: 'The extension disconnected before replying' });
  }
}

function handleConnection(socket: WebSocket): void {
  socket.on('error', () => {});

  if (extension) {
    socket.close(1013, 'Another extension is already connected');
    return;
  }

  extension = socket;
  console.log('Extension connected.');
  socket.on('message', handleMessage);
  socket.on('close', handleClose);
}

export function askExtension({ path, args }: ChromeRequest): Promise<Reply> {
  return new Promise((resolve) => {
    if (!extension) {
      resolve({ error: 'The extension is not connected; is Chrome running with it enabled?' });
      return;
    }

    lastId += 1;
    const request: ExtensionRequest = { id: lastId, path, args };
    const timeout = setTimeout(() => {
      settle(request.id, {
        error: `The extension did not reply within ${replyTimeoutMs / 1000} seconds`
      });
    }, replyTimeoutMs);

    pending.set(request.id, { resolve, timeout });
    extension.send(JSON.stringify(request));
  });
}

export async function listenForExtension(): Promise<void> {
  const { hostname, port } = new URL(url);
  const server = new WebSocketServer({
    host: hostname,
    port: Number(port),
    verifyClient: ({ origin }: { origin: string }) => origin === extensionOrigin
  });
  server.on('connection', handleConnection);
  await once(server, 'listening');
  console.log(`Listening for the extension on ${url}`);
}
