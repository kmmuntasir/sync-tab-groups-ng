# Chrome Web Store listing text

Copy each block into the matching dashboard field.

## Description

Sync Tab Groups Next Generation (NG) ties each browser window to a named group of tabs. Switch to a group and its tabs open in the window; switch away and they close but stay saved, ready to come back later.

It is a Manifest V3 port of Sync Tab Groups by Eric Masseran (Morikko), for Chrome and other Chromium browsers.

FEATURES
- Groups of tabs, one per window, with pinned tabs kept inside their group
- Groups Manager: see, search, move and reorder all your groups and tabs
- Keyboard shortcuts and a right-click menu to move tabs between groups
- Export, import and automatic backups to files, and an optional bookmarks backup
- Optional sync across devices: Chrome sync (no sign-in needed), Google Drive, bookmarks or a local folder (off by default)
- Light, dark or system theme
- Open source (MIT): https://github.com/kmmuntasir/sync-tab-groups-ng

GUIDE
https://kmmuntasir.github.io/sync-tab-groups-ng/

## Single purpose

Organize the user's browser tabs in named groups, one group per window, so they can be closed, reopened, searched, backed up and synced.

## Permission justifications

- tabs: read the tabs of each window to save them in its group, and open or close tabs when the user switches groups.
- storage: save the groups and settings in the browser, and, when the user turns sync on with Chrome sync, in `chrome.storage.sync`.
- unlimitedStorage: users with many groups exceed the default local storage quota.
- downloads: save the exports and the automatic backup files the user asks for.
- notifications: show errors, import results and the offer to restore groups on a new install.
- contextMenus: right-click menu to move a tab to another group.
- offscreen: create the blob for downloads (service workers have no `URL.createObjectURL`), detect the system dark mode to pick the toolbar icon, and read/write the sync folder chosen by the user (File System Access).
- bookmarks (optional): requested only when the user turns on the bookmarks backup or chooses bookmarks as sync storage.
- identity (optional): requested only when the user signs in to Google Drive for sync (`launchWebAuthFlow`).
- Remote code: No. All code is in the package.

## Data usage (Privacy practices)

- Data handled: web history (the addresses and titles of the user's tabs), used only for the extension's function.
- Nothing collected by the developer. The data stays in the browser, or goes to the sync storage the user chooses (their own Google account, Google Drive, bookmarks or folder).
- Certify: not sold or transferred to third parties; not used for unrelated purposes; not used for creditworthiness or lending.

## Images

- Screenshots (1280x800): `screenshot-1-groups.png` to `screenshot-5-theme.png`, in this order.
- Small promo tile (440x280): `promo-tile-440x280.png`.
- Marquee promo tile (1400x560): `marquee-1400x560.png`.
- Icon: `extension/share/icons/tabspace-active-128.png`.

The demo groups in the screenshots were injected into a test browser; no personal data.

## Links

- Privacy policy: https://github.com/kmmuntasir/sync-tab-groups-ng/blob/master/PRIVACY.md
- Homepage: https://kmmuntasir.github.io/sync-tab-groups-ng/
- Support: https://github.com/kmmuntasir/sync-tab-groups-ng/issues
- Category: Productivity > Workflow & Planning. Language: English.
