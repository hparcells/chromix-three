import { tabAddress } from '../tabs.js';
import { forMatchingTabs, type Command } from '../helpers.js';

export const list: Command = {
  names: ['ls', 'list', 'tabs'],
  usage: 'ls [filter...]',
  description: 'list tabs as "id url title"',
  async run(filters) {
    await forMatchingTabs(filters, async (tab) => {
      console.log(`${tab.id} ${tabAddress(tab)} ${tab.title ?? ''}`);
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
