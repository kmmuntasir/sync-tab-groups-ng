# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [0.10.0] - 2026-12-26

### Added
- Next Generation theme (optional): a quiet, redesigned toolbar menu with search first, the current window marked in the list, one-click switch, actions on hover, Undo for close and delete, and full keyboard use. The settings pages get a side menu and one card per setting, with the help text always shown.
- Classic (Morikko Original) theme stays the default. Switch to Next Generation in Preferences > Interface > Theme.
- Next Generation toolbar icon: the Classic tiles with a green-to-blue gradient. The extension icon stays Classic while Classic is the default.
- Browser tab groups are kept: their tabs, title, color and collapsed state are saved with the group and rebuilt when the group opens again.
- Right-click menu: move a browser tab group, or all of them in the window, to new groups.
- Preferences > Sync: delete a device profile from the sync storage, for a device that no longer exists.
- The About page thanks Eric Masseran (Morikko), the author of the original Sync Tab Groups.
- The guide has Next Generation screenshots. The extension opens it with the screenshots of the theme in use, and a switch at the top of the guide changes them.

### Changed
- New installs sort groups A to Z. Existing settings are kept.
- New permission: `tabGroups`, to save and rebuild browser tab groups. The browser shows no warning for it.

### Fixed
- Restoring a backup did nothing when the browser window was larger than the screen.

## [0.9.0] - 2026-12-25

First release of Sync Tab Groups Next Generation (NG), a fork of the original extension. Based on [Sync Tab Groups](https://github.com/Morikko/sync-tab-groups) 0.8.2 by Eric Masseran (Morikko).

### Added
- Sync across devices (Preferences > Sync, off by default): per-device profiles, sync with another device or import a copy, conflict copies. Storage: Chrome sync (no sign-in needed), bookmarks or a local folder.
- Theme: System (default), Light or Dark, for the pages and the toolbar icon.
- Bookmarks backup, with the bookmarks permission asked only when it is turned on.
- User guide website.

### Changed
- Manifest V3: service worker background, `action`, offscreen document for downloads.
- Build: webpack 5, dart-sass, Babel targeting Chrome 116.
- Chrome and Chromium only: removed the Firefox code and settings (hidden tabs, group name in the window title) and the `sessions` and `tabHide` permissions.

### Fixed
- The window/group bindings survive a service worker restart.
- Bug fixes from the tabs-superpower fork (commit `af5899f`).
