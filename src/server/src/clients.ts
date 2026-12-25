import type { ChromeRequest, Reply, SocketFileName, WindowsPipe } from '@chromix-three/shared';
import { once } from 'node:events';
import { rmSync } from 'node:fs';
import { connect, createServer, type Socket } from 'node:net';
import { homedir, userInfo } from 'node:os';
import { join } from 'node:path';

import { askExtension, sendToExtension } from './extension.js';
import { parseJson } from './json.js';

const windowsPipe: WindowsPipe = `\\\\.\\pipe\\chromix-three-${userInfo().username}`;
const socketFileName: SocketFileName = '.chromix-three.sock';
const onWindows = process.platform === 'win32';
const address = onWindows ? windowsPipe : join(homedir(), socketFileName);
const retryMs = 2000;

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

function isInUse(path: string): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect(path);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('error', () => {
      resolve(false);
    });
  });
}

async function listen(): Promise<void> {
  if (!onWindows) {
    if (await isInUse(address)) {
      throw new Error(`${address} is in use`);
    }
    rmSync(address, { force: true });
    process.umask(0o177);
  }

  const server = createServer(handleClient);
  server.listen(address);
  await once(server, 'listening');
}

export async function listenForClients(): Promise<void> {
  try {
    await listen();
    sendToExtension({ status: 'connected' });
  } catch (error) {
    console.error(error);
    sendToExtension({ status: 'otherProfile' });
    setTimeout(listenForClients, retryMs);
  }
}
