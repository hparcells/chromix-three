import type { ChromeRequest, ExtensionReply, ExtensionRequest } from '@chromix-three/shared';

async function run({ path, args }: ChromeRequest): Promise<unknown> {
  if (path === 'ping') {
    return 'ok';
  }

  const [root, ...keys] = path.split('.');
  if (root !== 'chrome') {
    throw new Error(`Path must start with "chrome": ${path}`);
  }

  let parent: unknown = null;
  let value: unknown = chrome;
  for (const key of keys) {
    parent = value;
    value = (value as Record<string, unknown> | null | undefined)?.[key];
  }

  if (typeof value === 'undefined') {
    throw new Error(`Not available in Chrome or to this extension: ${path}`);
  }
  return typeof value === 'function' ? Reflect.apply(value, parent, args) : value;
}

export async function handleRequest(request: ExtensionRequest): Promise<ExtensionReply> {
  const { id } = request;
  try {
    const result = (await run(request)) ?? null;
    if (typeof result === 'function' || typeof result === 'symbol') {
      throw new Error(`Result cannot be serialized: ${request.path}`);
    }

    return { id, result: JSON.parse(JSON.stringify(result)) as unknown };
  } catch (error) {
    return { id, error: error instanceof Error ? error.message : String(error) };
  }
}
