import { callChrome } from '../connection.js';
import { forMatchingTabs, requireFilter, type Command } from '../helpers.js';

export const remove: Command = {
  names: ['rm', 'remove', 'close'],
  usage: 'rm <filter...>',
  description: 'close tabs',
  async run(filters) {
    requireFilter(filters, remove.usage);
    await forMatchingTabs(filters, (tab) => callChrome('chrome.tabs.remove', tab.id));
  }
};
