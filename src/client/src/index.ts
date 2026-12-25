#! /usr/bin/env node

import { chalkStderr } from 'chalk';
import { UsageError } from './helpers.js';
import { runCommand } from './commands/index.js';
import { clean } from './text.js';

process.stdout.on('error', () => {
  process.exitCode = 1;
});

const [name = 'help', ...args] = process.argv.slice(2);

try {
  await runCommand(name, args);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`${chalkStderr.red('chromix-three:')} ${clean(message)}`);
  process.exitCode = error instanceof UsageError ? 2 : 1;
}
