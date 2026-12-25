import chalk from 'chalk';
import { callChrome } from '../connection.js';
import type { Command } from '../helpers.js';

export const ping: Command = {
  names: ['ping'],
  usage: 'ping',
  description: 'check that the server and extension are working',
  async run() {
    await callChrome('ping');
    console.log(chalk.green('Ok'));
  }
};
