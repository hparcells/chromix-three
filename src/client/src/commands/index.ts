import { UsageError, type Command } from '../helpers.js';
import { file } from './file.js';
import { focus, select } from './focus.js';
import { createHelp, isHelpFlag, showUsage } from './help.js';
import { install, uninstall } from './install.js';
import { list, listIds } from './list.js';
import { navigate } from './navigate.js';
import { open } from './open.js';
import { ping } from './ping.js';
import { raw } from './raw.js';
import { reload } from './reload.js';
import { remove } from './remove.js';
import { version } from './version.js';

const commands: Command[] = [
  list,
  listIds,
  focus,
  select,
  reload,
  navigate,
  remove,
  open,
  file,
  raw,
  ping,
  install,
  uninstall,
  version
];
const commandsByName = new Map(
  [...commands, createHelp(commands)].flatMap((command) =>
    command.names.map((name) => [name, command])
  )
);

export async function runCommand(name: string, args: string[]): Promise<void> {
  const command = commandsByName.get(name);
  if (!command) {
    throw new UsageError(`Unknown command: ${name}. See chromix-three --help`);
  }
  if (args.some(isHelpFlag)) {
    showUsage(command);
    return;
  }
  await command.run(args);
}
