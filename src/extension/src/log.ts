export interface LogEntry {
  text: string;
  time: number;
  count: number;
}

const MAX_ENTRIES = 100;

/** Kept until Chrome closes, because Chrome can stop the service worker at any time. */
export async function readLog(): Promise<LogEntry[]> {
  const { log = [] } = await chrome.storage.session.get<{ log?: LogEntry[] }>('log');
  return log;
}

const saved = readLog();

/** Newest first. A repeated entry is counted instead of added again. */
export async function writeLog(text: string): Promise<void> {
  const entries = await saved;
  const count = entries[0]?.text === text ? (entries.shift()?.count ?? 0) + 1 : 1;
  entries.unshift({ text, time: Date.now(), count });
  entries.splice(MAX_ENTRIES);
  await chrome.storage.session.set({ log: entries });
}
