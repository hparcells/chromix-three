import { findTabs, type Tab } from './tabs.js';

export interface Command {
  names: string[];
  usage: string;
  description: string;
  run: (args: string[]) => Promise<void>;
}

export class UsageError extends Error {}

export async function getMatchingTabs(filters: string[]): Promise<Tab[]> {
  const tabs = await findTabs(filters);
  if (tabs.length === 0) {
    process.exitCode = 1;
  }
  return tabs;
}

export async function forMatchingTabs(
  filters: string[],
  action: (tab: Tab) => Promise<unknown>
): Promise<void> {
  const tabs = await getMatchingTabs(filters);
  await Promise.all(tabs.map(action));
}

export function requireFilter(filters: string[], usage: string): void {
  if (filters.every((filter) => filter.trim() === '')) {
    throw new UsageError(`Refusing to change every open tab. Usage: ${usage}`);
  }
}

export function requireArguments(args: string[], usage: string): void {
  if (args.length === 0 || args[0] === '') {
    throw new UsageError(`Missing argument. Usage: ${usage}`);
  }
}
