import { readFile } from 'node:fs/promises';
import type { Command } from '../helpers.js';

export const version: Command = {
  names: ['version', '-v', '--version'],
  usage: 'version',
  description: 'show the installed version',
  async run() {
    const file = new URL('../../../package.json', import.meta.url);
    const { version: installed } = JSON.parse(await readFile(file, 'utf8'));
    console.log(installed);
  }
};
