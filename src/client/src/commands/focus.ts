import { focusWindow, selectTab } from '../tabs.js';
import { forMatchingTabs, type Command } from '../helpers.js';

export const focus: Command = {
  names: ['focus', 'activate'],
  usage: 'focus [filter...]',
  description: 'select tabs and focus their windows',
  async run(filters) {
    await forMatchingTabs(filters, async (tab) => {
      await selectTab(tab);
      await focusWindow(tab);
    });
  }
};

export const select: Command = {
  names: ['select'],
  usage: 'select [filter...]',
  description: 'select tabs without focusing their windows',
  async run(filters) {
    await forMatchingTabs(filters, selectTab);
  }
};
