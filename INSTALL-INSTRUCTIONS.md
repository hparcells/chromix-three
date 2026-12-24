# Installing chromix-three

chromix-three lets you control Chrome from the command line. It has three parts, and you need all of them:

- **The extension** runs inside Chrome and does the work.
- **The server** runs in the background and passes commands to the extension.
- **The `chromix-three` command** is what you type or call from scripts.

The extension isn't on the Chrome Web Store, so you download it and load it yourself. To build everything from source instead, see [Building locally](#building-locally).

## Requirements

- [Node.js](https://nodejs.org/) 22.13 or newer, which includes npm
- Google Chrome 120 or newer

## 1. Install the commands

```shell
npm install -g https://github.com/hparcells/chromix-three/releases/latest/download/chromix-three.tgz
```

You can now use `chromix-three` and `chromix-three-server` from any folder. On macOS or Linux, if this fails with a permission error, see [Troubleshooting](#troubleshooting).

## 2. Download the extension

1. Download [chromix-three-extension.zip](https://github.com/hparcells/chromix-three/releases/latest/download/chromix-three-extension.zip).
2. Unzip it somewhere permanent.

## 3. Load the extension

1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** in the top right.
3. Click **Load unpacked**.
4. Select the unzipped `chromix-three-extension` folder, the one with `manifest.json` directly inside it.
5. _Optional: Click the puzzle-piece icon in the toolbar and pin **Chromix-Three** to keep its status visible._

A red `!` on the icon means the extension isn't connected. That's expected until you start the server.

## 4. Start the server

```shell
chromix-three-server
```

Leave it running. The extension connects by itself, usually within a few seconds and at most about 30. The server then prints `Extension connected.`

## 5. Check that it works

In a second terminal, run:

```shell
chromix-three ping
chromix-three ls
```

`ping` should print `Ok`, and `ls` should list your open tabs. Run `chromix-three help` to see every command.

## Start the server with Windows

1. Press `Win+R`, type `shell:startup` and press Enter.
2. In the folder that opens, right-click and choose **New > Shortcut**.
3. Enter `cmd /c chromix-three-server` as the location, then give it a name.

The server now starts when you sign in. Closing its window stops it.

## Updating

1. Stop the server.
2. Run the install command from [step 1](#1-install-the-commands) again.
3. Download the [extension](https://github.com/hparcells/chromix-three/releases/latest/download/chromix-three-extension.zip) again, and replace the files in your existing folder with the new ones.
4. Click the reload icon on Chromix-Three in `chrome://extensions`.
5. Start the server again.

## Uninstalling

1. Remove Chromix-Three in `chrome://extensions`.
2. Stop the server, and delete its startup shortcut if you made one.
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
```

Then follow the steps above from [Load the extension](#3-load-the-extension), but select the `dist/extension` folder inside `chromix-three`. If you already loaded the released extension, remove it first.

While you work on the code, run this instead of `chromix-three-server`:

```shell
npm run dev
```

It starts the server and rebuilds whenever you save a file. The server restarts by itself, but you need to reload the extension in `chrome://extensions` after changing its code.

## Troubleshooting

Click the extension's icon to see its connection status.

| Problem                                                    | What to do                                                                                                                               |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `chromix-three` is not recognized or not found             | Open a new terminal. If that doesn't help, run the install command again.                                                                |
| PowerShell says running scripts is disabled                | Use Command Prompt, or type `chromix-three.cmd` instead of `chromix-three`. The same works for `npm.cmd` and `chromix-three-server.cmd`. |
| Installing fails with a permission error on macOS or Linux | Install Node.js with a version manager such as [nvm](https://github.com/nvm-sh/nvm), then try again.                                     |
| npm shows a `404` or says the package name is not valid    | The download link is wrong. Copy the whole install command again.                                                                        |
| `The server is not running`                                | Start it with `chromix-three-server`.                                                                                                    |
| `The extension is not connected`                           | Check that Chrome is open and the extension is turned on, then wait up to 30 seconds. If it still fails, reload the extension.           |
| `Could not start. Is the server already running?`          | A server is already running, so you don't need another. Otherwise, another program is using port 7443.                                   |
| The popup says it's in use by another profile              | Only one Chrome profile can connect at a time. Turn the extension off in the other profile.                                              |
| Chrome can't find the manifest                             | Select the folder that has `manifest.json` directly inside it. If you built it yourself, that's `dist/extension`, not `src/extension`.   |
