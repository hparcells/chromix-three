import { reloadTab } from '../tabs.js';
import { forMatchingTabs, type Command } from '../helpers.js';

export const reload: Command = {
  names: ['reload'],
  usage: 'reload [filter...]',
  description: 'reload tabs',
  async run(filters) {
    await forMatchingTabs(filters, reloadTab);
  }
};
