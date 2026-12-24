import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findTabs, focusWindow, reloadTab, selectTab, tabAddress, type Tab } from '../tabs.js';
import { requireArguments, type Command } from '../helpers.js';
import { openAddress } from './open.js';

function showsFile(tab: Tab, path: string): boolean {
  const address = tabAddress(tab);
  if (!address.startsWith('file:')) {
    return false;
  }
  try {
    const shown = fileURLToPath(address);
    return process.platform === 'win32'
      ? shown.toLowerCase() === path.toLowerCase()
      : shown === path;
  } catch {
    return false;
  }
}

async function showFile(target: string): Promise<void> {
  const url = target.startsWith('file://') ? target : pathToFileURL(resolve(target)).href;
  const path = fileURLToPath(url);
  const tab = (await findTabs([])).find((candidate) => showsFile(candidate, path));
  if (!tab) {
    await openAddress(url);
    return;
  }
  await selectTab(tab);
  await reloadTab(tab);
  await focusWindow(tab);
}

export const file: Command = {
  names: ['file'],
  usage: 'file <path...>',
  description: 'show local files, reloading a tab that is already open',
  async run(files) {
    requireArguments(files, file.usage);
    await Promise.all(files.map(showFile));
  }
};
