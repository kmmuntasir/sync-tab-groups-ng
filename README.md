# Sync Tab Groups Next Generation

[![CI](https://github.com/kmmuntasir/sync-tab-groups-ng/actions/workflows/ci.yml/badge.svg)](https://github.com/kmmuntasir/sync-tab-groups-ng/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Sync Tab Groups Next Generation** (Sync Tab Groups NG) manages your tabs in groups, one window
per group. Switch to a group and its tabs open in the window; switch away and they close but stay
saved. Search, back up and sync your groups across devices.

This is a fork of [Sync Tab Groups](https://github.com/Morikko/sync-tab-groups) by
[Eric Masseran (Morikko)](https://github.com/Morikko), ported to Manifest V3 so it runs on current
Chrome and other Chromium browsers (Chromium, Brave, Edge, Thorium, Vivaldi...). The original
extension is MV2, which current Chrome no longer runs, and is no longer maintained. All the credit
for the extension goes to its original author. Read the story of the project in
[the article about Sync Tab Groups](https://medium.com/@Morikko/the-story-of-sync-tab-groups-the-web-extension-for-managing-your-tabs-d40ebb1079ec).

**[User guide](https://kmmuntasir.github.io/sync-tab-groups-ng/)**

| Groups in the menu | Dark theme | Search |
| --- | --- | --- |
| ![Groups in the menu](docs/screenshots/popup-expanded-light.png) | ![Dark theme](docs/screenshots/popup-expanded-dark.png) | ![Search](docs/screenshots/popup-search-light.png) |

| Groups Manager | Sync across devices |
| --- | --- |
| ![Groups Manager](docs/screenshots/manager-light.png) | ![Sync settings](docs/screenshots/sync-light.png) |

## Install

- Chrome Web Store: coming soon.
- From source:
  1. Run `npm install`, then `npm run release`.
  2. Open `chrome://extensions` and turn on **Developer mode**.
  3. Click **Load unpacked** and select `release/build`.

To move your groups from the old extension, import a JSON export or a backup file of the old
version in **Preferences > Groups > Import**.

## Features added in this fork

- Sync across devices, off by default, in **Preferences > Sync**. Each device saves its groups in
  a profile; **Sync with it** joins the profile of another device (both keep the same groups),
  **Import a copy** adds its groups once. A group open in a window is never changed by the sync;
  when a closed group was changed on two devices, the newer version wins and the other is kept as
  a closed copy named `<group> (conflict: <device>)`. Storage, chosen by the user:
  - Browser sync (`chrome.storage.sync`, up to 100 KB, needs Google sync in the browser).
  - Google Drive hidden app folder: needs an OAuth client ID in the build, see
    [docs/google-drive-setup.md](docs/google-drive-setup.md).
  - Bookmarks, synced by the browser with the bookmarks.
  - A local folder (offline backup, or a Dropbox/OneDrive/Syncthing folder).
- Theme: **System** (default), **Light** or **Dark**, in **Preferences > Interface**, for every
  page of the extension and the toolbar icon.
- Bookmarks backup, off by default, in **Preferences > Groups > Bookmarks**.
- The `bookmarks` and `identity` permissions are optional: the browser asks for them only when
  you turn on a feature that needs them.

## What changed from the original

- `manifest_version` 3: `action`, service worker background; 16/48/128 icons added.
- Chrome and Chromium only. The Firefox code is removed: hidden tabs (`tabHide`), the group
  name in the window title, and the `sessions` window binding. On Firefox, use
  [Tabs Superpower](https://github.com/officialmmt/tabs-superpower), a Firefox fork of the original.
- Service worker lifecycle: listeners are registered at top level and wait for the groups to
  load; a worker restart keeps the window/group bindings (`storage.session` flag) instead of
  guessing them again; a keep-alive stops Chrome from unloading the in-memory state.
- Downloads (export, backups, logs): the blob is created in an offscreen document, because
  service workers have no `URL.createObjectURL`.
- Build: webpack 5, dart-sass, Babel targeting Chrome 116, `webextension-polyfill` 0.12.
- Bug fixes from the [tabs-superpower](https://github.com/officialmmt/tabs-superpower) fork
  by Melih (MIT), commit `af5899f`.

See [CHANGELOG.md](CHANGELOG.md).

## Known limits

- Folder sync: after a browser restart, the browser may ask to allow the folder access again.
- A group open in windows on two devices at once is not merged: each window keeps its tabs.

## Development

| Command | What it does |
| --- | --- |
| `npm run build` | Development build in `build/` |
| `npm run watch` | Development build, rebuilt on change |
| `npm run release` | Production build in `release/build` and `release/sync-tab-groups.zip` |
| `npm run lint` | ESLint, errors only |
| `npm test` | Sync merge tests (`node --test`) |
| `npm run clean` | Remove `build/` and `release/` |

The guide website is in `docs/` and served by GitHub Pages. See
[CONTRIBUTING.md](CONTRIBUTING.md) to send changes.

## Privacy

No data goes to the developer: no server, analytics or remote code. See [PRIVACY.md](PRIVACY.md).
Report security issues as described in [SECURITY.md](SECURITY.md).

## Credits

- Original extension and guide: Eric Masseran ([Morikko](https://github.com/Morikko)).
- Translations of the original: German (@bitkleberAST), Russian (@Александр), Spanish
  ([@lucas-mancini](https://github.com/lucas-mancini/)), Taiwanese Mandarin (@rzfang), French
  (@ko-dever).
- Bug fixes: [tabs-superpower](https://github.com/officialmmt/tabs-superpower) by Melih.
- Third-party software: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

[MIT](LICENSE). Copyright 2017 Eric Masseran, 2026 Muntasir Billah Munna.
