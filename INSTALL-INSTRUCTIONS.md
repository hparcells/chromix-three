# Installing chromix-three

chromix-three lets you control Chrome from the command line. It has three parts, and you need all of them:

- **The extension** runs inside Chrome and does the work.
- **The server** runs in the background and passes commands to the extension.
- **The `chromix-three` command** is what you type or call from scripts.

The extension isn't on the Chrome Web Store, so you build it from this repository and load it yourself.

## Requirements

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 22.13 or newer, which includes npm
- Google Chrome 120 or newer

## 1. Download and build

```shell
git clone https://github.com/hparcells/chromix-three.git
cd chromix-three
npm install
npm run build
```

Keep this folder where it is after installing. Both Chrome and the commands run from the `dist` folder inside it.

## 2. Add the commands

From the `chromix-three` folder, run:

```shell
npm link
```

You can now use `chromix-three` and `chromix-three-server` from any folder. On macOS or Linux, if this fails with a permission error, see [Troubleshooting](#troubleshooting).

## 3. Load the extension

1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** in the top right.
3. Click **Load unpacked**.
4. Select the `dist/extension` folder inside `chromix-three`.
5. *Optional: Click the puzzle-piece icon in the toolbar and pin **Chromix-Three** to keep its status visible.*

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
4. Right-click the new shortcut, choose **Properties**, set **Run** to **Minimized** and click **OK**.

The server now starts when you sign in. Closing its window stops it.

## Updating

From the `chromix-three` folder, run:

```shell
git pull
npm install
npm run build
```

Then restart the server, and click the reload icon on Chromix-Three in `chrome://extensions`.

## Uninstalling

1. Remove Chromix-Three in `chrome://extensions`.
2. Stop the server, and delete its startup shortcut if you made one.
3. Run `npm uninstall -g chromix-three`.
4. Delete the `chromix-three` folder.

## Troubleshooting

Click the extension's icon to see its connection status.

| Problem                                                    | What to do                                                                                                                               |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `chromix-three` is not recognized or not found             | Run `npm link` again from the `chromix-three` folder, then open a new terminal.                                                          |
| PowerShell says running scripts is disabled                | Use Command Prompt, or type `chromix-three.cmd` instead of `chromix-three`. The same works for `npm.cmd` and `chromix-three-server.cmd`. |
| `npm link` fails with a permission error on macOS or Linux | Install Node.js with a version manager such as [nvm](https://github.com/nvm-sh/nvm), then try again.                                     |
| `The server is not running`                                | Start it with `chromix-three-server`.                                                                                                    |
| `The extension is not connected`                           | Check that Chrome is open and the extension is turned on, then wait up to 30 seconds. If it still fails, reload the extension.           |
| `Could not start. Is the server already running?`          | A server is already running, so you don't need another. Otherwise, another program is using port 7443.                                   |
| The popup says it's in use by another profile              | Only one Chrome profile can connect at a time. Turn the extension off in the other profile.                                              |
| Chrome can't find the manifest                             | Run `npm run build`, and make sure you select `dist/extension`, not `src/extension`.                                                     |
