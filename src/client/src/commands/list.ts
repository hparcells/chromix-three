import chalk from 'chalk';
import { tabAddress } from '../tabs.js';
import { forMatchingTabs, getMatchingTabs, type Command } from '../helpers.js';
import { formatTable } from '../table.js';

const PRETTY_FLAGS = ['--pretty', '-p'];
const DEFAULT_WIDTH = 80;

async function printTable(filters: string[]): Promise<void> {
  const tabs = await getMatchingTabs(filters);
  if (tabs.length > 0) {
    const width = process.stdout.isTTY ? process.stdout.columns - 1 : DEFAULT_WIDTH;
    console.log(formatTable(tabs, width));
  }
}

export const list: Command = {
  names: ['ls', 'list', 'tabs'],
  usage: 'ls [--pretty] [filter...]',
  description: 'list tabs as "id url title", or as a table with --pretty or -p',
  async run(args) {
    const filters = args.filter((arg) => !PRETTY_FLAGS.includes(arg));
    if (filters.length < args.length) {
      await printTable(filters);
      return;
    }
    await forMatchingTabs(filters, async (tab) => {
      console.log(`${chalk.cyan(tab.id)} ${chalk.dim(tabAddress(tab))} ${tab.title ?? ''}`);
    });
  }
};

export const listIds: Command = {
  names: ['tid'],
  usage: 'tid [filter...]',
  description: 'list tab ids only',
  async run(filters) {
    await forMatchingTabs(filters, async (tab) => {
      console.log(`${tab.id}`);
    });
  }
};
