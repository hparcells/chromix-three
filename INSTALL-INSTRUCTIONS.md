# Installing chromix-three

chromix-three lets you control Chrome from the command line. It has three parts, and you need all of them:

- **The extension** runs inside Chrome and does the work.
- **The server** passes commands to the extension. Chrome starts and stops it for you.
- **The `chromix-three` command** is what you type or call from scripts.

The extension isn't on the Chrome Web Store, so you download it and load it yourself. To build everything from source instead, see [Building locally](#building-locally).

## Requirements

- [Node.js](https://nodejs.org/) 22.13 or newer, which includes npm
- Google Chrome 120 or newer

## 1. Install the commands

```shell
npm install -g https://github.com/hparcells/chromix-three/releases/latest/download/chromix-three.tgz
```

You can now use `chromix-three` from any folder. On macOS or Linux, if this fails with a permission error, see [Troubleshooting](#troubleshooting).

## 2. Let Chrome start the server

```shell
chromix-three install
```

This tells Chrome where the server is. On Windows, it adds a registry entry for your user, so you don't need to be an administrator.

## 3. Download the extension

1. Download [chromix-three-extension.zip](https://github.com/hparcells/chromix-three/releases/latest/download/chromix-three-extension.zip).
2. Unzip it somewhere permanent.

## 4. Load the extension

1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** in the top right, and leave it on.
3. Click **Load unpacked**.
4. Select the unzipped `chromix-three-extension` folder, the one with `manifest.json` directly inside it.
5. _Optional: Click the puzzle-piece icon in the toolbar and pin **Chromix-Three** to keep its status visible._

The extension connects by itself. A red `!` on the icon means it isn't connected.

## 5. Check that it works

Run:

```shell
chromix-three ping
chromix-three ls
```

`ping` should print `Ok`, and `ls` should list your open tabs. Run `chromix-three help` to see every command.

## Updating

1. Run the install command from [step 1](#1-install-the-commands) again.
2. Run `chromix-three install` again.
3. Download the [extension](https://github.com/hparcells/chromix-three/releases/latest/download/chromix-three-extension.zip) again, and replace the files in your existing folder with the new ones.
4. Click the reload icon on Chromix-Three in `chrome://extensions`.

If you're updating from 1.0.1 or older, stop `chromix-three-server` first and delete its startup shortcut if you made one. You don't need either anymore.

## Uninstalling

1. Remove Chromix-Three in `chrome://extensions`.
2. Run `chromix-three uninstall`. This removes everything `chromix-three install` added.
3. Run `npm uninstall -g chromix-three`.
4. Delete the extension's folder.

## Building locally

Use this to change the code or to try changes that haven't been released yet. You also need [Git](https://git-scm.com/).

```shell
git clone https://github.com/hparcells/chromix-three.git
cd chromix-three
npm install
npm run build
npm link
chromix-three install
```

Then follow the steps above from [Load the extension](#4-load-the-extension), but select the `dist/extension` folder inside `chromix-three`. If you already loaded the released extension, remove it first.

While you work on the code, run:

```shell
npm run dev
```

It rebuilds whenever you save a file. The server restarts by itself, but you need to reload the extension in `chrome://extensions` after changing its code.

## Troubleshooting

Click the extension's icon to see its connection status. **Show log** lists recent commands and errors.

| Problem                                                    | What to do                                                                                                                                              |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chromix-three` is not recognized or not found             | Open a new terminal. If that doesn't help, run the install command again.                                                                               |
| PowerShell says running scripts is disabled                | Use Command Prompt, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` and answer `Y`.                                                        |
| An address with `&` is cut off or runs a command           | Put the address in double quotes. In PowerShell, use `chromix-three`, not `chromix-three.cmd`, which ignores the quotes.                                |
| Installing fails with a permission error on macOS or Linux | Install Node.js with a version manager such as [nvm](https://github.com/nvm-sh/nvm), then try again.                                                    |
| npm shows a `404` or says the package name is not valid    | The download link is wrong. Copy the whole install command again.                                                                                       |
| `Chrome is not connected`                                  | Check that Chrome is open and the extension and Developer mode are on, then run `chromix-three install` again. If it still fails, reload the extension. |
| It stopped working after you updated or moved Node.js      | Run `chromix-three install` again.                                                                                                                      |
| The popup says it's in use by another profile              | Only one Chrome profile receives commands at a time. Another takes over when you close it or turn its extension off.                                    |
| Chrome can't find the manifest                             | Select the folder that has `manifest.json` directly inside it. If you built it yourself, that's `dist/extension`, not `src/extension`.                  |
