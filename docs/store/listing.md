# Chrome Web Store listing text

What to enter in each field of the developer dashboard, tab by tab. Copy each block as it is.
Keep brand names to a minimum: a description that lists many of them can be rejected as keyword
spam.

Item ID: `nmknbpjenajlllicniihlakmlgfiileb`. Package to upload: `release/sync-tab-groups.zip`, built
by `npm run release` (no `key` field: the store rejects it).

## Package

Upload the zip. The name, the summary and the icon come from the manifest:

- Name: `Sync Tab Groups NG`.
- Summary (132 characters at most): the `extension_description` message in `extension/_locales`,
  translated in 7 languages. English, 110 characters:

  ```text
  Manage your tabs in groups, one window per group. Switch, search, back up and sync your groups across devices.
  ```

## Store listing

### Description

```text
Sync Tab Groups Next Generation (NG) ties each browser window to a named group of tabs. Switch to a group and its tabs open in the window; switch away and they close but stay saved, ready to come back later.

It is a Manifest V3 port of Sync Tab Groups by Eric Masseran (Morikko), for Chrome and other Chromium browsers.

Huge respect to Eric: all credit for the idea and the design goes to him. He built Sync Tab Groups and maintained it for years, and many people managed their tabs with it every day. This project exists to keep his work alive.

COMING FROM SYNC TAB GROUPS?
Pick the Classic (Morikko Original) theme and it looks and works the way you remember. Import a JSON export or a backup file of the old version in Preferences > Groups > Import, and your groups are back.

FEATURES
- Groups of tabs, one per window, with pinned tabs kept inside their group
- Groups Manager: see, search, move and reorder all your groups and tabs
- Keyboard shortcuts and a right-click menu to move tabs between groups
- Export, import and automatic backups to files, and an optional bookmarks backup
- Optional sync across devices: Chrome sync (no sign-in needed), bookmarks or a local folder (off by default)
- Two themes: Next Generation (a redesigned, keyboard-friendly menu) and Classic (Morikko Original), each light, dark or system. Next Generation gives each group a color
- Browser tab groups are kept: title, color and tabs come back when the group opens, on this device or another
- No account, no server, no tracking: your groups stay in your browser
- Open source (MIT): https://github.com/kmmuntasir/sync-tab-groups-ng

GUIDE
https://kmmuntasir.github.io/sync-tab-groups-ng/
```

### Other fields

- Category: Productivity > Workflow & Planning.
- Language: English.
- Store icon (128x128): `extension/share/icons/tabspace-active-128.png` (Classic, while Classic is the default theme). The Next Generation icon is `extension/share/icons/ng-128.png`: the Classic tiles with a green-to-blue gradient (source: `ng-icon.svg`).
- Screenshots (1280x800), in this order: `docs/store/screenshot-1-groups.png`,
  `screenshot-2-manager.png`, `screenshot-3-search.png`, `screenshot-4-sync.png`,
  `screenshot-6-ng-theme.png`. The store takes at most 5;
  `screenshot-5-theme.png` (Classic, light and dark) is used only in the README.
- Small promo tile (440x280): `docs/store/promo-tile-440x280.png`.
- Marquee promo tile (1400x560): `docs/store/marquee-1400x560.png`.
- Promo video: none.
- Official URL: none (needs a verified domain).
- Homepage URL: `https://kmmuntasir.github.io/sync-tab-groups-ng/`
- Support URL: `https://github.com/kmmuntasir/sync-tab-groups-ng/issues`
- Mature content: No.

The demo groups in the screenshots were injected into a test browser: no personal data.

## Privacy

### Single purpose

```text
Organize the user's browser tabs in named groups, one group per window, so they can be closed, reopened, searched, backed up and synced.
```

### Permission justifications

One field per permission:

| Permission | Justification |
| --- | --- |
| `tabs` | Read the tabs of each window to save them in its group, and open or close tabs when the user switches groups. |
| `tabGroups` | Read the browser tab groups of a window (title, color, collapsed) to save them with the group, and rebuild them when the group opens again. |
| `storage` | Save the groups and settings in the browser and, when the user turns on sync with Chrome sync, in `chrome.storage.sync`. |
| `unlimitedStorage` | Users with many groups and backups exceed the default local storage quota. |
| `downloads` | Save the exports and the automatic backup files the user asks for. |
| `notifications` | Show errors, import results and the offer to restore groups on a new install. |
| `contextMenus` | Right-click menu to move a tab to another group. |
| `offscreen` | Create the file for downloads (service workers have no `URL.createObjectURL`), detect the system dark mode to pick the toolbar icon, and read and write the sync folder the user chooses (File System Access). |
| `bookmarks` (optional) | Requested only when the user turns on the bookmarks backup or chooses bookmarks as sync storage. |

There are no host permissions and no content scripts.

### Remote code

No, I am not using remote code. All code is in the package.

### Data usage

Tick only **Web history**: the addresses and titles of the user's tabs, used only to save and
restore the groups. Leave every other category unticked.

Tick the three certifications:

- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

The developer receives no data. The groups stay in the browser, or go to the sync storage the user
chooses: their own Chrome sync, their bookmarks or a folder on their computer.

### Privacy policy URL

```text
https://github.com/kmmuntasir/sync-tab-groups-ng/blob/master/PRIVACY.md
```

## Distribution

- Payments: Free.
- Visibility: Public.
- Regions: All regions.

## Test instructions

Not needed: no account or sign-in. If the field must be filled:

```text
No account needed. Click the toolbar icon to open the menu, create a group, and switch between groups. Preferences > Sync shows the optional sync (off by default).
```

## Other stores

The same zip works in every Chromium browser. Reuse the text, images and privacy answers above.

- Brave, Vivaldi: they install from the Chrome Web Store. Nothing to submit.
- Microsoft Edge Add-ons: register free at Partner Center (`https://partner.microsoft.com/dashboard/microsoftedge`),
  then **Create new extension** and upload the zip. Review takes up to 7 business days. Edge needs a
  privacy policy URL: use the one above.
- Opera add-ons: sign in at `https://addons.opera.com/developer/` and upload the zip. Opera users can also
  install from the Chrome Web Store with the **Install Chrome Extensions** add-on.

### Firefox Add-ons (addons.mozilla.org)

Run `npm run release:firefox` and upload `release-firefox/sync-tab-groups-firefox.zip` at
`https://addons.mozilla.org/developer/` (**Submit a New Add-on**, **On this site**).

- Add-on ID: `sync-tab-groups-ng@kmmuntasir.github.io`. It is permanent after the first upload.
- Minimum version: Firefox 140. Not for Firefox for Android.
- Data collection: none (`data_collection_permissions` in the manifest).
- Source code: required, because webpack bundles and minifies the code. Upload a zip of the
  repository at the release tag, with these build steps for the reviewer:

  ```text
  Node.js 22 and npm. Run: npm ci && npm run release:firefox
  The add-on is built in release-firefox/build.
  ```

- Text, images and privacy policy: as above. In the description, Chrome sync is Firefox Sync, and
  there is no folder storage.
- `web-ext lint` (version 10) shows warnings, no errors: `offscreen` code that Firefox never runs,
  and `Function` and `innerHTML` in the bundled libraries.

## Before you submit

- After a version bump, upload a new zip built by `npm run release`.
- After a UI change, update the screenshots.

Store page: `https://chromewebstore.google.com/detail/nmknbpjenajlllicniihlakmlgfiileb`.
