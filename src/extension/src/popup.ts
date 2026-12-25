import { readLog, type LogEntry } from './log.js';
import type { Status } from './status.js';

const REFRESH_MS = 500;

const MESSAGES: Record<Status, { title: string; detail: string }> = {
  connecting: { title: 'Connecting…', detail: '' },
  connected: { title: 'Connected', detail: 'Ready to run commands.' },
  disconnected: {
    title: 'Server not running',
    detail: 'Run `chromix-three install`. This connects by itself.'
  },
  otherProfile: {
    title: 'In use by another profile',
    detail: 'Another Chrome profile is receiving the commands.'
  }
};

function formatPart(part: string, index: number): string | HTMLElement {
  if (index % 2 === 0) {
    return part;
  }
  const code = document.createElement('code');
  code.textContent = part;
  return code;
}

function setText(id: string, text: string): void {
  document.getElementById(id)?.replaceChildren(...text.split('`').map(formatPart));
}

function formatEntry({ text, time, count }: LogEntry): string {
  const repeats = count > 1 ? ` (${count} times)` : '';
  return `${new Date(time).toLocaleTimeString()}  ${text}${repeats}`;
}

async function showLog(): Promise<void> {
  const entries = await readLog();
  const text = entries.map(formatEntry).join('\n') || 'Nothing yet';
  const log = document.getElementById('log');
  if (log && log.textContent !== text) {
    log.textContent = text;
  }
}

function toggleLog({ currentTarget }: Event): void {
  const isOpen = document.body.classList.toggle('log-open');
  (currentTarget as HTMLElement).textContent = isOpen ? 'Hide log' : 'Show log';
}

async function refresh(): Promise<void> {
  const status = await chrome.runtime.sendMessage<string, Status>('status');
  document.body.dataset.status = status;
  setText('title', MESSAGES[status].title);
  setText('detail', MESSAGES[status].detail);
  await showLog();
}

document.getElementById('toggle-log')?.addEventListener('click', toggleLog);
setInterval(refresh, REFRESH_MS);
refresh();
