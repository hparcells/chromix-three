import chalk from 'chalk';
import { tabAddress } from '../tabs.js';
import { forMatchingTabs, getMatchingTabs, UsageError, type Command } from '../helpers.js';
import { formatTable } from '../table.js';
import { clean, toJson } from '../text.js';

const PRETTY_FLAGS = ['--pretty', '-p'];
const JSON_FLAG = '--json';
const DEFAULT_WIDTH = 80;

async function printTable(filters: string[]): Promise<void> {
  const tabs = await getMatchingTabs(filters);
  if (tabs.length > 0) {
    const width = process.stdout.isTTY ? process.stdout.columns - 1 : DEFAULT_WIDTH;
    console.log(formatTable(tabs, width));
  }
}

async function printJson(filters: string[]): Promise<void> {
  console.log(toJson(await getMatchingTabs(filters)));
}

export const list: Command = {
  names: ['ls', 'list', 'tabs'],
  usage: 'ls [--pretty | --json] [filter...]',
  description: 'list tabs as "id url title", a table (--pretty or -p) or JSON',
  async run(args) {
    const pretty = args.some((arg) => PRETTY_FLAGS.includes(arg));
    const json = args.includes(JSON_FLAG);
    const filters = args.filter((arg) => arg !== JSON_FLAG && !PRETTY_FLAGS.includes(arg));
    if (pretty && json) {
      throw new UsageError(`Use either --pretty or --json. Usage: ${list.usage}`);
    }
    if (pretty) {
      await printTable(filters);
      return;
    }
    if (json) {
      await printJson(filters);
      return;
    }
    await forMatchingTabs(filters, async (tab) => {
      console.log(
        `${chalk.cyan(tab.id)} ${chalk.dim(clean(tabAddress(tab)))} ${clean(tab.title ?? '')}`
      );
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
