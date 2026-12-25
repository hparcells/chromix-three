import chalk from 'chalk';
import { createTab, focusWindow, tabAddress } from '../tabs.js';
import { requireArguments, type Command } from '../helpers.js';
import { clean } from '../text.js';

export async function openAddress(url: string): Promise<void> {
  const tab = await createTab(url);
  await focusWindow(tab);
  console.log(`${chalk.cyan(tab.id)} ${clean(tabAddress(tab))}`);
}

export const open: Command = {
  names: ['open', 'create'],
  usage: 'open <address...>',
  description: 'open tabs, e.g. https://example.com',
  async run(addresses) {
    requireArguments(addresses, open.usage);
    await Promise.all(addresses.map(openAddress));
  }
};
