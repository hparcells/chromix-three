import type { ChromeRequest, ExtensionReply, Reply, ServerMessage } from '@chromix-three/shared';
import { parseJson } from './json.js';

const replyTimeoutMs = 30000;
const maxMessageBytes = 1024 * 1024;
const headerBytes = 4;

interface PendingRequest {
  resolve: (reply: Reply) => void;
  timeout: NodeJS.Timeout;
}

const pending = new Map<number, PendingRequest>();
let lastId = 0;
let bodyBytes: number | null = null;

function isExtensionReply(message: unknown): message is ExtensionReply {
  return (
    typeof message === 'object' &&
    message !== null &&
    'id' in message &&
    typeof message.id === 'number' &&
    ('error' in message ? typeof message.error === 'string' : 'result' in message)
  );
}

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

function readPart(): Buffer | null {
  const size = bodyBytes ?? headerBytes;
  const part = process.stdin.read(size) as Buffer | null;
  return part?.length === size ? part : null;
}

function readMessages(): void {
  for (let part = readPart(); part; part = readPart()) {
    if (bodyBytes === null) {
      bodyBytes = part.readUInt32LE();
    } else {
      bodyBytes = null;
      handleMessage(part);
    }
  }
}

export function sendToExtension(message: ServerMessage): boolean {
  const body = Buffer.from(JSON.stringify(message));
  if (body.length > maxMessageBytes) {
    return false;
  }
  const header = Buffer.alloc(headerBytes);
  header.writeUInt32LE(body.length);
  process.stdout.write(Buffer.concat([header, body]));
  return true;
}

export function askExtension({ path, args }: ChromeRequest): Promise<Reply> {
  return new Promise((resolve) => {
    lastId += 1;
    const id = lastId;
    const timeout = setTimeout(() => {
      settle(id, {
        error: `The extension did not reply within ${replyTimeoutMs / 1000} seconds`
      });
    }, replyTimeoutMs);

    pending.set(id, { resolve, timeout });
    if (!sendToExtension({ id, path, args })) {
      settle(id, { error: 'The request is too large. Chrome allows up to 1 MB' });
    }
  });
}

export function listenForExtension(): void {
  process.stdin.on('readable', readMessages);
  process.stdin.on('end', () => {
    process.exit();
  });
  process.stdout.on('error', () => {
    process.exit();
  });
}
