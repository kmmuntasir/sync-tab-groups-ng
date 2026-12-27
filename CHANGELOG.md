# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [0.12.0] - 2026-12-27

### Added
- Groups Manager: bulk delete. The checkbox button next to the search shows a checkbox on each group and tab; tick some, then Delete, and confirm. Works in both themes.
- Groups Manager, split view: move many tabs at once. Tick them on one side, then click Move here on a group on the other side. They keep their order.
- Firefox 140 or later: the same extension, built with `npm run release:firefox`. Chrome sync becomes Firefox Sync (turn on Add-ons in the Firefox sync settings); bookmarks sync works too, and syncs groups between Chrome and Firefox when a bookmark sync tool shares the bookmarks between them. Firefox has no folder sync. The default device name says Firefox, like "Firefox on Linux (bd71)". Releases attach a Firefox zip too.
- Next Generation menu: set its height. Drag the bottom edge of the menu, or use Preferences > Appearance > Popup height (300 to 590 px).
- Next Generation menu: when folder sync is paused because the browser wants the folder allowed again (often after a restart), a line in the menu says so, with an Allow button.

### Changed
- Next Generation menu: compact rows like the Classic menu, so more groups fit, with the same text and icon size.
- Store screenshots: the fifth one shows the Next Generation theme.

### Fixed
- Export: the export window, and the browser's save dialog with it, no longer closes by itself after 6 seconds. It closes once the file is saved, and stays open with its selection when the save is canceled.
- Tabs whose icon can't be shown, like the new tab page, have a globe instead of a broken image, in the menus and the Groups Manager.
- Chrome: tabs without a saved icon (synced or imported groups) no longer log "Not allowed to load local resource: chrome://branding/content/icon32.png".
- Tabs waiting to load keep their saved icon when the browser can't fetch it (offline, site down).
- Firefox: closing a group in another window could save it with no tabs.
- Saving a window as a group with a name always makes a new group. It could link the window to an existing empty group and drop the name.
- Firefox: groups with addresses of another browser (extension pages, `edge://` settings) open them on the page that shows the address, like Chrome.
- Firefox: a window closed right after it opens no longer reports an error.
- Firefox: the Classic menu has a sans-serif font, and the Next Generation menu a slim scrollbar, like Chrome.
- A page opened right after the theme is changed no longer mixes the two themes.
- Preferences: the advice to load waiting tabs before the extension is disabled is no longer marked Chrome only. Firefox closes these tabs too.
- Next Generation menu: renaming a group no longer scrolls the list back to the top.

## [0.11.0] - 2026-12-26

### Added
- Group colors (Next Generation theme): each new group gets a color from a palette of 16, with a shade for light and one for dark mode. New groups get a color no other group uses while one is left (grey last), shown as a dot before its name in the menu and the Groups Manager. Click the dot to change it. Turn it off in Preferences > Appearance > Group colors. Colors sync; a group made from a browser tab group keeps its color.
- Preferences > Sync: rename the profile this device syncs. The groups move to the new name and the old profile is deleted once the new one is saved.
- Preferences (Next Generation): the version number at the bottom of the side menu.
- Sync carries the browser tab groups (title, color, collapsed) to the other devices, with every storage. Devices on 0.10.0 still read the tabs, without their tab group.
- README screenshot of the Next Generation theme.

### Changed
- Next Generation theme: the Groups Manager and the import/export selector get the new look: cards, a search box, a Single/Split switch and a New group button. Same features. The shortcuts and privileged URL pages follow the theme too.
- New devices get a clearer default sync name, like "Chrome on Linux (6c45)". Existing names are kept.

### Fixed
- Next Generation menu: expanding a long group no longer squeezes the search box or narrows the list. The list has a slim 4 px scrollbar with its space always kept.
- Next Generation menu: the list keeps a minimum height, like the original, so a short list no longer cuts off the color picker. The picker floats above the list and opens upward near the bottom.
- The page shown while a tab waits to load follows the system light or dark mode: no more white flash in dark mode.
- Classic theme: tabs without an icon no longer log an error in the menu.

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
