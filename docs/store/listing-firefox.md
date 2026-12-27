# Firefox Add-ons listing text

What to enter at each step on `https://addons.mozilla.org/developers/`. Copy each block as it is.
The Chrome Web Store text is in [listing-chrome.md](listing-chrome.md).

## Files to upload

Take both from the GitHub release, so they come from the same tag:

- Add-on: `sync-tab-groups-ng-firefox-<version>.zip`.
- Source code: **Source code (zip)**.

To build the add-on zip yourself, run `npm run release:firefox`. It writes
`release-firefox/sync-tab-groups-firefox.zip`.

## Upload

1. Click **Submit a New Add-on** and choose **On this site**.
2. Upload the add-on zip. Mozilla's checker shows warnings but no errors: `offscreen` code that
   Firefox never runs, and `Function` and `innerHTML` in the bundled libraries.
3. Select Firefox for desktop only, not Firefox for Android.

The add-on ID is `sync-tab-groups-ng@kmmuntasir.github.io`. It is permanent after the first upload.
The minimum version is Firefox 140.

## Source code

Answer **Yes**: webpack bundles and minifies the code. Upload the source code zip.

## Describe the add-on

### Name

```text
Sync Tab Groups NG
```

### Summary

```text
Manage your tabs in groups, one window per group. Switch, search, back up and sync your groups across devices.
```

### Description

```text
Sync Tab Groups Next Generation (NG) ties each browser window to a named group of tabs. Switch to a group and its tabs open in the window; switch away and they close but stay saved, ready to come back later.

It is a Manifest V3 port of Sync Tab Groups by Eric Masseran (Morikko), for Firefox 140 or later.

Huge respect to Eric: all credit for the idea and the design goes to him. He built Sync Tab Groups and maintained it for years, and many people managed their tabs with it every day. This project exists to keep his work alive.

COMING FROM SYNC TAB GROUPS?
Pick the Classic (Morikko Original) theme and it looks and works the way you remember. Import a JSON export or a backup file of the old version in Preferences > Groups > Import, and your groups are back.

FEATURES
- Groups of tabs, one per window, with pinned tabs kept inside their group if you want
- Groups Manager: see, search, move and reorder all your groups and tabs, many at once
- Keyboard shortcuts and a right-click menu to move tabs between groups
- Export, import and automatic backups to files, and an optional bookmarks backup
- Optional sync across devices: Firefox Sync or bookmarks (off by default)
- Two themes: Next Generation (a redesigned, keyboard-friendly menu) and Classic (Morikko Original), each light, dark or system. Next Generation gives each group a color
- Browser tab groups are kept: title, color and tabs come back when the group opens, on this device or another
- No server, no tracking: the developer receives no data
- Open source (MIT): https://github.com/kmmuntasir/sync-tab-groups-ng

GUIDE
https://kmmuntasir.github.io/sync-tab-groups-ng/
```

### Other fields

- Experimental: No.
- Requires payment: No.
- Category: Tabs.
- Support email: optional, and public. Leave it empty to keep yours private.
- Support website: `https://github.com/kmmuntasir/sync-tab-groups-ng/issues`
- License: MIT.
- Privacy policy: Yes. Paste the text of [PRIVACY.md](../../PRIVACY.md).

### Notes to reviewer

```text
No account is needed. Click the toolbar icon to open the menu, create a group, and switch between groups. Preferences > Sync shows the optional sync (off by default).

Build steps: Node.js 22 and npm. Run: npm ci && npm run release:firefox
The add-on is built in release-firefox/build.

The code is shared with the Chrome version. The offscreen API calls are for the Chrome service worker only: Firefox never runs them.
```

## After the submission

Add these on the **Edit Product Page** of the add-on:

- Homepage: `https://kmmuntasir.github.io/sync-tab-groups-ng/`
- Icon: `extension/share/icons/tabspace-active-128.png`
- Screenshots, in this order: `docs/store/screenshot-1-groups.png`, `screenshot-2-manager.png`,
  `screenshot-3-search.png`, `screenshot-5-theme.png`, `screenshot-6-ng-theme.png`. Do not use
  `screenshot-4-sync.png`: it shows Chrome sync and folder storage.

## New versions

Open the add-on in the Developer Hub, click **Upload New Version**, and upload the new add-on zip
and its source code zip.
