# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0] - 2026-12-25

### Added

- `chromix-three --version`, which shows the installed version.
- `chromix-three ls --json`, which lists tabs as JSON.
- Colors in the terminal.

### Fixed

- `-h` and `--help` after a command now show its help instead of running it. Before, `rm -h` could close tabs.
- Two Windows accounts can now use chromix-three at the same time.

### Security

- Page titles can no longer control the terminal. Before, a website could hide or fake rows in `chromix-three ls`.

## [2.0.0] - 2026-12-24

### Added

- `chromix-three install` and `chromix-three uninstall`, which set up and remove everything Chrome needs to start the server.
- A log of recent commands and errors in the extension's popup.
- Add extension icon.

### Changed

- Chrome now starts and stops the server by itself. After updating, run `chromix-three install` and update the extension.

### Removed

- The `chromix-three-server` command.

## [1.0.1] - 2026-12-24

### Added

- Release files now have the same name in every version.

## [1.0.0] - 2026-12-24

- Initial application.
