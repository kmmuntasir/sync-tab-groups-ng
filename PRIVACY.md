# Privacy Policy

_Last updated: 2026-12-20_

**Sync Tab Groups Next Generation** (Sync Tab Groups NG) does not collect, transmit or sell any personal data to the developer or any third party. The developer has no server and receives no data.

## What the extension stores

- Your groups: their names and the title, address and pinned state of each tab.
- Your settings, and a short error log kept in memory to help with bug reports.

This data is stored locally in your browser (`chrome.storage.local`). It leaves your device only as described below.

## Backups and export

The extension keeps backup copies of your groups in the browser storage. Exports, and backup files if you turn them on (off by default), are saved to your downloads folder. The optional bookmarks backup (off by default) saves your groups as bookmarks in your browser.

## Optional sync

If you turn on **Preferences > Sync** (off by default), your groups (names, tab titles and addresses) are saved in the storage you choose:

- **Chrome sync**: `chrome.storage.sync`, synced by your browser through the Google account signed in to it (no sign-in in the extension), under Google's terms.
- **Google Drive**: a hidden app folder in your own Google Drive that only this extension can access (scope `drive.appdata`). The sign-in token is kept in the browser session only.
- **Bookmarks**: a bookmarks folder, synced by your browser like your other bookmarks.
- **A folder**: a file in a folder you pick on your computer.

The groups of private windows are never synced. Turning sync off stops all sync traffic.

No analytics, telemetry, advertising or remote code are used.

## Permissions

- `tabs`: read the tabs of your windows to save them in groups, and open or close them when you switch groups.
- `storage`, `unlimitedStorage`: save your groups and settings in the browser; large sessions can exceed the default quota.
- `downloads`: save exports and backup files.
- `notifications`: show errors, import results and the restore offer.
- `contextMenus`: the right-click menu to move tabs between groups.
- `offscreen`: create download files, detect the system dark mode for the toolbar icon, and access the sync folder.
- `bookmarks` (optional): asked only when you turn on the bookmarks backup or the bookmarks sync.
- `identity` (optional): asked only when you sign in to Google Drive for sync.

## Contact

Open an issue at https://github.com/kmmuntasir/sync-tab-groups-ng/issues.
