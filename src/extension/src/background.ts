import type { HostName, ServerMessage } from '@chromix-three/shared';
import { writeLog } from './log.js';
import { handleRequest } from './request.js';
import { setStatus } from './status.js';

const HOST_NAME: HostName = 'com.hunterparcells.chromix_three';
const RETRY_MS = 3000;

let port: chrome.runtime.Port | null = null;
let retryTimer = 0;

function connect(): void {
  if (port) {
    return;
  }
  clearTimeout(retryTimer);

  const current = chrome.runtime.connectNative(HOST_NAME);
  port = current;

  current.onMessage.addListener(async (message: ServerMessage) => {
    if ('status' in message) {
      setStatus(message.status);
      writeLog(message.status === 'connected' ? 'Connected' : 'Another profile is connected');
      return;
    }
    const reply = await handleRequest(message);
    writeLog('error' in reply ? `${message.path} failed: ${reply.error}` : message.path);
    if (port === current) {
      current.postMessage(reply);
    }
  });

  current.onDisconnect.addListener(() => {
    writeLog(`Disconnected: ${chrome.runtime.lastError?.message ?? 'No reason given'}`);
    setStatus('disconnected');
    port = null;
    retryTimer = setTimeout(connect, RETRY_MS);
  });
}

chrome.runtime.onStartup.addListener(connect);
chrome.runtime.onInstalled.addListener(connect);
chrome.alarms.onAlarm.addListener(connect);
chrome.alarms.create('reconnect', { periodInMinutes: 0.5 });

connect();
