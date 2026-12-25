import chalk from 'chalk';
import { tabAddress, type Tab } from './tabs.js';

const GAP = '  ';
const MIN_TEXT_WIDTH = 20;
const DOUBLE_WIDTH =
  /[\u1100-\u115f\u2e80-\u303e\u3041-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]|\p{Emoji_Presentation}|\ufe0f/u;
const INVISIBLE = /[\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;

const segmenter = new Intl.Segmenter();

function characters(text: string): string[] {
  return Array.from(segmenter.segment(text), ({ segment }) => segment);
}

function characterWidth(character: string): number {
  return DOUBLE_WIDTH.test(character) ? 2 : 1;
}

function textWidth(text: string): number {
  return characters(text).reduce((total, character) => total + characterWidth(character), 0);
}

function clean(text: string): string {
  return text
    .replace(INVISIBLE, '')
    .replace(/[\p{Cc}\s]+/gu, ' ')
    .trim();
}

function shortenAddress(address: string): string {
  return address.replace(/^https:\/\/(www\.)?/, '').replace(/^([^/?#]+)\/$/, '$1');
}

function truncate(text: string, width: number): string {
  if (textWidth(text) <= width) {
    return text;
  }
  let result = '';
  let used = 1;
  for (const character of characters(text)) {
    used += characterWidth(character);
    if (used > width) {
      break;
    }
    result += character;
  }
  return `${result.trimEnd()}…`;
}

function fit(text: string, width: number): string {
  const shown = truncate(text, width);
  return shown + ' '.repeat(width - textWidth(shown));
}

function columnWidth(cells: string[]): number {
  return Math.max(...cells.map(textWidth));
}

export function formatTable(tabs: Tab[], terminalWidth: number): string {
  const ids = ['ID', ...tabs.map((tab) => String(tab.id))];
  const titles = ['TITLE', ...tabs.map((tab) => clean(tab.title ?? ''))];
  const addresses = ['URL', ...tabs.map((tab) => clean(shortenAddress(tabAddress(tab))))];

  const idWidth = columnWidth(ids);
  const available = Math.max(terminalWidth - idWidth - 2 * GAP.length, MIN_TEXT_WIDTH);
  const titleSpace = Math.max(Math.floor(available / 2), available - columnWidth(addresses));
  const titleWidth = Math.min(columnWidth(titles), titleSpace);
  const addressWidth = Math.min(columnWidth(addresses), available - titleWidth);

  const [header, ...rows] = ids.map((id, index) => [
    id.padStart(idWidth),
    fit(titles[index], titleWidth),
    truncate(addresses[index], addressWidth)
  ]);
  const rule = [idWidth, titleWidth, addressWidth].map((width) => '─'.repeat(width));
  const lines = rows.map(([id, title, address]) =>
    [chalk.cyan(id), title, chalk.dim(address)].join(GAP)
  );
  return [chalk.bold(header.join(GAP)), chalk.dim(rule.join(GAP)), ...lines].join('\n');
}
