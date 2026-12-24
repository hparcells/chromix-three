import type { Status } from './status.js';

const REFRESH_MS = 500;

const MESSAGES: Record<Status, { title: string; detail: string }> = {
  connecting: { title: 'Connecting…', detail: '' },
  connected: { title: 'Connected', detail: 'Ready to run commands.' },
  disconnected: {
    title: 'Server not running',
    detail: 'Start it with `chromix-three-server`. This connects by itself.'
  },
  otherProfile: {
    title: 'In use by another profile',
    detail: 'Another Chrome profile is connected to the server.'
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

async function refresh(): Promise<void> {
  const status = await chrome.runtime.sendMessage<string, Status>('status');
  document.body.dataset.status = status;
  setText('title', MESSAGES[status].title);
  setText('detail', MESSAGES[status].detail);
}

setInterval(refresh, REFRESH_MS);
refresh();
