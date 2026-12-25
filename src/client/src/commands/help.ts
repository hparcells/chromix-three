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

function describe({ names, description }: Command): string {
  const aliases = names.slice(1).join(', ');
  return description + (aliases && chalk.dim(` (also: ${aliases})`));
}

function formatRow(command: Command): string {
  return `  ${chalk.cyan(command.usage.padEnd(36))} ${describe(command)}`;
}

export function isHelpFlag(arg: string): boolean {
  return arg === '-h' || arg === '--help';
}

export function showUsage(command: Command): void {
  console.log(`${chalk.bold('Usage:')} chromix-three ${command.usage}\n\n${describe(command)}`);
}

export function createHelp(commands: Command[]): Command {
  const help: Command = {
    names: ['help', '-h', '--help'],
    usage: 'help',
    description: 'show this text',
    async run() {
      const lines = [...commands, help].map(formatRow).join('\n');
      console.log(
        `${chalk.bold('Usage:')} chromix-three <command> [arguments]\n\n${chalk.bold('Commands:')}\n${lines}\n\n${DETAILS}`
      );
    }
  };
  return help;
}
