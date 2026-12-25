import { watchFile } from 'node:fs';
import { listenForClients } from './clients.js';
import { listenForExtension } from './extension.js';

const checkMs = 1000;

function exitOnChange(file: string): void {
  watchFile(file, { interval: checkMs }, (current, previous) => {
    if (current.mtimeMs !== previous.mtimeMs) {
      process.exit();
    }
  });
}

const [launcher] = process.argv.slice(2);
[import.meta.filename, launcher].forEach(exitOnChange);

listenForExtension();
listenForClients();
