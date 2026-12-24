import { callChrome } from '../connection.js';
import { forMatchingTabs, requireArguments, requireFilter, type Command } from '../helpers.js';

export const navigate: Command = {
  names: ['url'],
  usage: 'url <address> <filter...>',
  description: 'send tabs to another address',
  async run(args) {
    requireArguments(args, navigate.usage);
    const [url, ...filters] = args;
    requireFilter(filters, navigate.usage);
    await forMatchingTabs(filters, (tab) => callChrome('chrome.tabs.update', tab.id, { url }));
  }
};
