import type { Command } from '../helpers.js';
import { installHost, uninstallHost } from '../host.js';

export const install: Command = {
  names: ['install'],
  usage: 'install',
  description: 'let Chrome start the server (run once)',
  async run() {
    await installHost();
    console.log('Installed. Chrome now starts the server by itself.');
  }
};

export const uninstall: Command = {
  names: ['uninstall'],
  usage: 'uninstall',
  description: 'undo install (run before removing chromix-three)',
  async run() {
    await uninstallHost();
    console.log('Uninstalled. Chrome no longer starts the server.');
  }
};
