import { callChrome } from './connection.js';

export interface Tab {
  id: number;
  windowId: number;
  url?: string;
  pendingUrl?: string;
  title?: string;
}

const QUERY_FLAGS = new Set([
  'active',
  'pinned',
  'audible',
  'muted',
  'highlighted',
  'discarded',
  'autoDiscardable',
  'currentWindow',
  'lastFocusedWindow'
]);

export function tabAddress(tab: Tab): string {
  return [tab.url, tab.pendingUrl].find(Boolean) ?? '';
}

function matches(tab: Tab, filter: string): boolean {
  if (/^\d+$/.test(filter)) {
    return tab.id === Number(filter);
  }
  return tabAddress(tab).includes(filter) || (tab.title ?? '').includes(filter);
}

export async function findTabs(filters: string[]): Promise<Tab[]> {
  const query: Record<string, boolean> = {};
  const rest: string[] = [];
  for (const filter of filters) {
    const name = filter.replace(/^[-!+]/, '');
    if (QUERY_FLAGS.has(name)) {
      query[name] = !/^[-!]/.test(filter);
    } else {
      rest.push(filter);
    }
  }

  const tabs = (await callChrome('chrome.tabs.query', query)) as Tab[];
  return tabs.filter((tab) => rest.every((filter) => matches(tab, filter)));
}

export async function createTab(url: string): Promise<Tab> {
  return (await callChrome('chrome.tabs.create', { url })) as Tab;
}

export async function selectTab(tab: Tab): Promise<void> {
  await callChrome('chrome.tabs.update', tab.id, { active: true });
}

export async function reloadTab(tab: Tab): Promise<void> {
  await callChrome('chrome.tabs.reload', tab.id, {});
}

export async function focusWindow(tab: Tab): Promise<void> {
  await callChrome('chrome.windows.update', tab.windowId, { focused: true });
}
