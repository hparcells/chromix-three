import type { ChromeRequest, Reply, SocketFileName, WindowsPipe } from '@chromix-three/shared';
import { once } from 'node:events';
import { rmSync } from 'node:fs';
import { createServer, type Socket } from 'node:net';
import { homedir } from 'node:os';
import { join } from 'node:path';

import { askExtension } from './extension.js';
import { parseJson } from './json.js';

const windowsPipe: WindowsPipe = '\\\\.\\pipe\\chromix-three';
const socketFileName: SocketFileName = '.chromix-three.sock';

function isChromeRequest(message: unknown): message is ChromeRequest {
  return (
    typeof message === 'object' &&
    message !== null &&
    'path' in message &&
    typeof message.path === 'string' &&
    'args' in message &&
    Array.isArray(message.args)
  );
}

async function answer(line: string): Promise<Reply> {
  const request = parseJson(line);
  return isChromeRequest(request)
    ? askExtension(request)
    : { error: 'Invalid request. Expected JSON like {"path":"chrome.tabs.query","args":[{}]}' };
}

function handleClient(socket: Socket): void {
  let partialLine = '';

  async function handleLine(line: string): Promise<void> {
    const reply = await answer(line);
    if (socket.writable) {
      socket.write(`${JSON.stringify(reply)}\n`);
    }
  }

  socket.on('error', () => {});

  socket.setEncoding('utf8');

  socket.on('data', (chunk: string) => {
    const lines = (partialLine + chunk).split('\n');
    partialLine = lines.pop() ?? '';
    lines.forEach(handleLine);
  });
}

export async function listenForClients(): Promise<void> {
  const onWindows = process.platform === 'win32';
  const path = onWindows ? windowsPipe : join(homedir(), socketFileName);

  if (!onWindows) {
    rmSync(path, { force: true });
    process.umask(0o177);
  }

  const server = createServer(handleClient);
  server.listen(path);
  await once(server, 'listening');
  console.log(`Listening for clients on ${path}`);
}
