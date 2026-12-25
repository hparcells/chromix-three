import { callChrome } from '../connection.js';
import { requireArguments, type Command } from '../helpers.js';
import { toJson } from '../text.js';

function parseRawArgument(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export const raw: Command = {
  names: ['raw', 'json'],
  usage: 'raw <path> [argument...]',
  description: 'call any Chrome API and print the result as JSON',
  async run(args) {
    requireArguments(args, raw.usage);
    const [path, ...rest] = args;
    console.log(toJson(await callChrome(path, ...rest.map(parseRawArgument))));
  }
};
