# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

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
