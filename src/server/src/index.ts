#! /usr/bin/env node

import { listenForClients } from './clients.js';
import { listenForExtension } from './extension.js';

try {
  await listenForExtension();
  await listenForClients();
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`Could not start. Is the server already running? (${reason})`);
  process.exit(1);
}
