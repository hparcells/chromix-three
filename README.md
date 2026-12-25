# chromix-three

Control Google Chrome from the command line.

```shell
chromix-three focus mail.google.com    # jump to your Gmail tab
chromix-three rm stackoverflow.com     # close every Stack Overflow tab
chromix-three reload localhost         # refresh your dev site without leaving your editor
```

chromix-three is a modern rewrite of [chromix-too](https://github.com/smblott-github/chromix-too) by Stephen Blott.

## Installation

See [INSTALL-INSTRUCTIONS.md](INSTALL-INSTRUCTIONS.md).

## Usage

```shell
chromix-three <command> [arguments]
```

| Command                     | What it does                                                |
| --------------------------- | ----------------------------------------------------------- |
| `ls [filter...]`            | List tabs. Add `--pretty` or `-p` for a table, or `--json`. |
| `tid [filter...]`           | List tab ids only                                           |
| `focus [filter...]`         | Switch to a tab and bring its window forward                |
| `select [filter...]`        | Switch to a tab without bringing its window forward         |
| `open <address...>`         | Open tabs. Use full addresses, including `https://`.        |
| `url <address> <filter...>` | Send matching tabs to another address                       |
| `reload [filter...]`        | Reload tabs                                                 |
| `rm <filter...>`            | Close tabs                                                  |
| `file <path...>`            | Show a local file, reloading its tab if it's already open   |
| `raw <path> [argument...]`  | Call any Chrome API the extension can use                   |
| `ping`                      | Check that everything is connected                          |
| `install`                   | Let Chrome start the server. Run it once.                   |
| `uninstall`                 | Undo `install`                                              |
| `version`                   | Show the installed version. Also `--version` or `-v`.       |
| `help`                      | Show all commands, aliases and filters                      |

### Filters

Filters choose which tabs a command applies to. A tab has to match all of them.

| Filter    | Matches                                                        |
| --------- | -------------------------------------------------------------- |
| `github`  | Tabs with this text in their address or title (case-sensitive) |
| `1234`    | The tab with this id                                           |
| `pinned`  | Pinned tabs. Also `active`, `audible`, `muted` and others.     |
| `-pinned` | Tabs that aren't pinned                                        |

**With no filter, `focus`, `select` and `reload` apply to every tab.** `rm` and `url` refuse to run without one.

```shell
chromix-three ls -p github             # show GitHub tabs in a table
chromix-three rm -pinned youtube.com   # close YouTube tabs, except pinned ones
```

### Calling Chrome directly

`raw` calls Chrome's [extension APIs](https://developer.chrome.com/docs/extensions/reference/api) and prints the result as JSON:

```shell
chromix-three raw chrome.windows.getAll
chromix-three raw chrome.bookmarks.search github
```

### In scripts

Commands exit with `0` on success, `1` if something failed or no tab matched, and `2` if they were used incorrectly. This opens Gmail only if it isn't already open:

```shell
chromix-three focus mail.google.com || chromix-three open https://mail.google.com
```

With AutoHotkey, this switches to Gmail:

```autohotkey
Run, %A_ComSpec% /c "chromix-three focus mail.google.com", , "Hide"
```

## License

[MIT](LICENSE)
