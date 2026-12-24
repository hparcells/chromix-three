import type { ExtensionRequest, KeepAlive, WebSocketUrl } from '@chromix-three/shared';
import { handleRequest } from './request.js';
import { setStatus } from './status.js';

const SERVER_URL: WebSocketUrl = 'ws://127.0.0.1:7443';
const KEEP_ALIVE: KeepAlive = { type: 'keepalive' };
const KEEP_ALIVE_MS = 20000;
const RETRY_MS = 2000;
const OTHER_PROFILE_CODE = 1013;

let socket: WebSocket | null = null;
let retryTimer = 0;

function connect(): void {
  if (socket) {
    return;
  }
  clearTimeout(retryTimer);

  const current = new WebSocket(SERVER_URL);
  let keepAliveTimer = 0;
  socket = current;

  function send(message: string): void {
    if (current.readyState === WebSocket.OPEN) {
      current.send(message);
    }
  }

  current.addEventListener('open', () => {
    setStatus('connected');
    keepAliveTimer = setInterval(send, KEEP_ALIVE_MS, JSON.stringify(KEEP_ALIVE));
  });

  current.addEventListener('message', ({ data }: MessageEvent<string>) => {
    handleRequest(JSON.parse(data) as ExtensionRequest).then(send);
  });

  current.addEventListener('close', ({ code }) => {
    setStatus(code === OTHER_PROFILE_CODE ? 'otherProfile' : 'disconnected');
    clearInterval(keepAliveTimer);
    socket = null;
    retryTimer = setTimeout(connect, RETRY_MS);
  });
}

chrome.runtime.onStartup.addListener(connect);
chrome.runtime.onInstalled.addListener(connect);
chrome.alarms.onAlarm.addListener(connect);
chrome.alarms.create('reconnect', { periodInMinutes: 0.5 });

connect();
