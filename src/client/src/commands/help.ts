import chalk from 'chalk';
import type { Command } from '../helpers.js';

const DETAILS = `${chalk.bold('Filters')} (a tab must match all of them):
  1234                                 the tab with this id
  pinned, +pinned                      tabs with this flag set
  -pinned, !pinned                     tabs with this flag not set
  any other text                       tabs with this text in their address or title

${chalk.bold('Flags:')} active pinned audible muted highlighted discarded autoDiscardable currentWindow
       lastFocusedWindow

${chalk.bold('Exit status:')} 0 on success, 1 on failure or if no tab matches, 2 if used incorrectly.`;

function describe({ names, usage, description }: Command): string {
  const aliases = names.slice(1).join(', ');
  const also = aliases && chalk.dim(` (also: ${aliases})`);
  return `  ${chalk.cyan(usage.padEnd(36))} ${description}${also}`;
}

export function createHelp(commands: Command[]): Command {
  const help: Command = {
    names: ['help', '-h', '--help'],
    usage: 'help',
    description: 'show this text',
    async run() {
      const lines = [...commands, help].map(describe).join('\n');
      console.log(
        `${chalk.bold('Usage:')} chromix-three <command> [arguments]\n\n${chalk.bold('Commands:')}\n${lines}\n\n${DETAILS}`
      );
    }
  };
  return help;
}
