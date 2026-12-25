import type { HostName } from '@chromix-three/shared';
import { execFile } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const HOST_NAME: HostName = 'com.hunterparcells.chromix_three';
const EXTENSION_ORIGIN = 'chrome-extension://laahffnbipkngbbpegkhkkidmmbnhgod/';
const REGISTRY_KEY = `HKCU\\Software\\Google\\Chrome\\NativeMessagingHosts\\${HOST_NAME}`;

const ON_WINDOWS = process.platform === 'win32';
const FOLDER = ON_WINDOWS
  ? join(process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'), 'chromix-three')
  : join(homedir(), '.chromix-three');
const LAUNCHER = join(FOLDER, ON_WINDOWS ? 'server.bat' : 'server.sh');

function manifestFolder(): string {
  switch (process.platform) {
    case 'win32':
      return FOLDER;
    case 'darwin':
      return join(homedir(), 'Library/Application Support/Google/Chrome/NativeMessagingHosts');
    default:
      return join(homedir(), '.config/google-chrome/NativeMessagingHosts');
  }
}

const MANIFEST = join(manifestFolder(), `${HOST_NAME}.json`);

function registry(...args: string[]): Promise<unknown> {
  const program = join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'reg.exe');
  return promisify(execFile)(program, args, { windowsHide: true });
}

async function isRegistered(): Promise<boolean> {
  try {
    await registry('query', REGISTRY_KEY);
    return true;
  } catch {
    return false;
  }
}

function launcherScript(): string {
  const node = realpathSync(process.execPath);
  const server = fileURLToPath(new URL('../server/index.js', import.meta.url));

  if (ON_WINDOWS) {
    const [nodePath, serverPath] = [node, server].map((path) => path.replaceAll('%', '%%'));
    return [
      '@echo off',
      'chcp 65001 >nul',
      'cd /d "%SystemRoot%"',
      `"${nodePath}" "${serverPath}" "%~f0"`,
      ''
    ].join('\r\n');
  }

  const [nodePath, serverPath] = [node, server].map((path) => path.replaceAll("'", "'\\''"));
  return `#!/bin/sh\nexec '${nodePath}' '${serverPath}' "$0"\n`;
}

export async function installHost(): Promise<void> {
  const manifest = {
    name: HOST_NAME,
    description: 'chromix-three server',
    path: LAUNCHER,
    type: 'stdio',
    allowed_origins: [EXTENSION_ORIGIN]
  };

  await mkdir(FOLDER, { recursive: true });
  await mkdir(dirname(MANIFEST), { recursive: true });
  await writeFile(LAUNCHER, launcherScript(), { mode: 0o755 });
  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  if (ON_WINDOWS) {
    await registry('add', REGISTRY_KEY, '/ve', '/t', 'REG_SZ', '/d', MANIFEST, '/f');
  }
}

export async function uninstallHost(): Promise<void> {
  if (ON_WINDOWS && (await isRegistered())) {
    await registry('delete', REGISTRY_KEY, '/f');
  }
  await rm(MANIFEST, { force: true });
  await rm(FOLDER, { recursive: true, force: true });
}
