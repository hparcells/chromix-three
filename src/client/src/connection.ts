import { connect } from 'node:net';
import { homedir, userInfo } from 'node:os';
import { join } from 'node:path';
import type { ChromeRequest, Reply, SocketFileName, WindowsPipe } from '@chromix-three/shared';

const WINDOWS_PIPE: WindowsPipe = `\\\\.\\pipe\\chromix-three-${userInfo().username}`;
const SOCKET_FILE_NAME: SocketFileName = '.chromix-three.sock';
const SERVER_ADDRESS =
  process.platform === 'win32' ? WINDOWS_PIPE : join(homedir(), SOCKET_FILE_NAME);

const REPLY_TIMEOUT_SECONDS = 35;
const NEWLINE = 0x0a;

function describeSocketError(error: NodeJS.ErrnoException): Error {
  if (error.code === 'ENOENT' || error.code === 'ECONNREFUSED') {
    return new Error(
      'Chrome is not connected. Check that it is open with the extension enabled, or run chromix-three install.'
    );
  }
  return new Error(`The connection to the server failed: ${error.message}`);
}

function exchange(request: ChromeRequest): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const socket = connect(SERVER_ADDRESS);

    const timer = setTimeout(() => {
      reject(new Error(`No reply from the server in ${REPLY_TIMEOUT_SECONDS} seconds`));
      socket.destroy();
    }, REPLY_TIMEOUT_SECONDS * 1000);

    socket.on('data', (chunk: Buffer) => {
      const end = chunk.indexOf(NEWLINE);
      if (end === -1) {
        chunks.push(chunk);
        return;
      }
      chunks.push(chunk.subarray(0, end));
      resolve(Buffer.concat(chunks).toString());
      socket.destroy();
    });
    socket.on('error', (error) => {
      reject(describeSocketError(error));
    });
    socket.on('close', () => {
      clearTimeout(timer);
      reject(new Error('The server closed the connection without replying'));
    });

    socket.write(`${JSON.stringify(request)}\n`);
  });
}

function parseReply(line: string): Reply {
  try {
    return JSON.parse(line) as Reply;
  } catch {
    throw new Error('The server sent an invalid reply');
  }
}

export async function callChrome(path: string, ...args: unknown[]): Promise<unknown> {
  const reply = parseReply(await exchange({ path, args }));
  if ('error' in reply) {
    throw new Error(reply.error);
  }
  return reply.result;
}
